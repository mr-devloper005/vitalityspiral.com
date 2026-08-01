import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Building2,
  Camera,
  CheckCircle2,
  ExternalLink,
  FileDown,
  FileText,
  Globe2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchTaskPostBySlug, fetchTaskPosts } from '@/lib/task-data'
import { dedupeUrls } from '@/editable/cards/PostCards'
import { getTaskConfig, SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { taskDisplayLabel, taskDisplaySingular } from '@/editable/content/task-labels'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { Ads, getSlotSizes } from '@/lib/ads'

export const revalidate = 3

export async function generateEditableDetailMetadata(
  task: TaskKey,
  params: Promise<{ slug?: string; username?: string }>,
) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({
  task,
  params,
}: {
  task: TaskKey
  params: Promise<{ slug?: string; username?: string }>
}) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  const related = (await fetchTaskPosts(task, 7)).filter((item) => item.slug !== post.slug).slice(0, 4)
  const comments = task === 'article' ? await fetchArticleComments(post.slug, 50) : []
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

const getContent = (post: SitePost) =>
  post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media)
    ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url))
    : []
  const images = Array.isArray(content.images)
    ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url))
    : []
  const singleImages = ['image', 'featuredImage', 'thumbnail', 'logo', 'avatar']
    .map((key) => asText(content[key]))
    .filter((url) => url && isUrl(url))
  return dedupeUrls([...media, ...images, ...singleImages]).slice(0, 12)
}

const getBody = (post: SitePost) => {
  const content = getContent(post)
  return (
    asText(content.body) ||
    asText(content.description) ||
    asText(content.details) ||
    post.summary ||
    'Details will fill in as they are added.'
  )
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const safeUrl = (value: string) => (/^https?:\/\//i.test(value) ? value : '#')

const linkifyMarkdown = (value: string) =>
  value.replace(
    /\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi,
    (_match, label, url) =>
      `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`,
  )

const linkifyText = (value: string) =>
  linkifyMarkdown(value).replace(
    /(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi,
    (_match, prefix, url) =>
      `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`,
  )

const hardenLinks = (html: string) =>
  html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_match, attrs) => {
    let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    if (!/\starget=/i.test(next)) next += ' target="_blank"'
    if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
    return `<a ${next}>`
  })

const sanitizeHtml = (html: string) =>
  hardenLinks(
    html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'),
  )

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const summaryText = (post: SitePost) =>
  post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || ''
const stripHtml = (value: string) =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const comparable = (value: string) => stripHtml(value).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const leadText = (post: SitePost) => {
  const summary = summaryText(post)
  if (!summary) return ''
  const lead = stripHtml(summary)
  if (!lead) return ''
  const leadKey = comparable(lead)
  return leadKey && comparable(getBody(post)).includes(leadKey) ? '' : lead
}
const categoryOf = (post: SitePost, fallback: string) =>
  asText(getContent(post).category) || post.tags?.[0] || fallback
const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

const pickRandom = <T,>(list: readonly T[]): T => list[0]

export function TaskDetailView({
  task,
  post,
  related,
  comments = [],
}: {
  task: TaskKey
  post: SitePost
  related: SitePost[]
  comments?: Array<{ id: string; name: string; comment: string; createdAt: string }>
}) {
  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        {task === 'listing' ? <ListingDetail post={post} related={related} /> : null}
        {task === 'classified' ? <ClassifiedDetail post={post} related={related} /> : null}
        {task === 'image' ? <ImageDetail post={post} related={related} /> : null}
        {task === 'sbm' ? <BookmarkDetail post={post} related={related} /> : null}
        {task === 'pdf' ? <PdfDetail post={post} related={related} /> : null}
        {task === 'profile' ? <ProfileDetail post={post} related={related} /> : null}
        {task === 'article' ? <ArticleDetail post={post} related={related} comments={comments} /> : null}
      </main>
    </EditableSiteShell>
  )
}

function Kicker({ task, children }: { task: TaskKey; children: React.ReactNode }) {
  const theme = getTaskTheme(task)
  return (
    <div className="flex items-center gap-2.5">
      <span className={dc.type.eyebrow}>— {theme.kicker}</span>
      <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">{children}</span>
    </div>
  )
}

function BackLink({ task }: { task: TaskKey }) {
  const taskConfig = getTaskConfig(task)
  return (
    <Link
      href={taskConfig?.route || '/'}
      className="editable-mono inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-muted)] transition-colors duration-300 hover:text-[var(--tk-text)]"
    >
      <ArrowLeft className="h-3.5 w-3.5" /> Back to {taskDisplayLabel(task).toLowerCase()}
    </Link>
  )
}

/* ====================================================================== */
/* Article — long-form journal entry, single reading column                */
/* ====================================================================== */
function ArticleDetail({
  post,
  related,
  comments,
}: {
  post: SitePost
  related: SitePost[]
  comments: Array<{ id: string; name: string; comment: string; createdAt: string }>
}) {
  const images = getImages(post)
  return (
    <>
      <article className={`${dc.shell.sectionRead} pt-[110px] pb-[100px] sm:pt-[140px]`}>
        <BackLink task="article" />
        <p className={`${dc.type.eyebrowMuted} mt-14`}>— {categoryOf(post, 'Journal')}</p>
        <h1 className={`mt-6 ${dc.type.display}`}>{post.title}</h1>
        <p className="editable-mono mt-6 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
          Filed in {SITE_CONFIG.name}
        </p>
        {images[0] ? (
          <div className="mt-14 overflow-hidden rounded-[10px] bg-[var(--tk-raised)]">
            <img src={images[0]} alt="" className="aspect-[16/9] w-full object-cover" />
          </div>
        ) : null}
        <BodyContent post={post} />
        <EditableArticleComments slug={post.slug} comments={comments} />
      </article>
      <RelatedStrip task="article" related={related} />
    </>
  )
}

/* ====================================================================== */
/* Places (listing) — premium directory record with sticky sidebar         */
/* ====================================================================== */
function ListingDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const hero = images[0]
  const address = getField(post, ['address', 'location', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const hours = getField(post, ['hours', 'openingHours', 'schedule'])
  const mapSrc = mapSrcFor(post)
  const verified = Boolean(getField(post, ['verified', 'trusted']))
  const tags = Array.isArray(post.tags) ? post.tags.slice(0, 6) : []
  const singular = taskDisplaySingular('listing')

  return (
    <section className={`${dc.shell.section} pt-[110px] pb-[120px] sm:pt-[140px]`}>
      <BackLink task="listing" />

      {/* Editorial header */}
      <header className="mt-14">
        <Kicker task="listing">{singular} record</Kicker>
        <h1 className={`mt-8 max-w-[18ch] ${dc.type.display}`}>{post.title}</h1>
        <div className="mt-8 flex flex-wrap items-center gap-4 text-[13px] font-medium text-[var(--tk-muted)]">
          {address ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {address}
            </span>
          ) : null}
          {phone ? (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" /> {phone}
            </span>
          ) : null}
          {hours ? (
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" /> {hours}
            </span>
          ) : null}
          {verified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tk-text)] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em]">
              <ShieldCheck className="h-3 w-3" /> Verified
            </span>
          ) : null}
        </div>
      </header>

      {/* Cinematic hero — one prominent image at 21:9 */}
      {hero ? (
        <div className="mt-14 overflow-hidden rounded-[10px] bg-[var(--tk-raised)]">
          <img src={hero} alt="" className="aspect-[21/9] w-full object-cover" />
        </div>
      ) : (
        <div className="mt-14 flex aspect-[21/9] w-full items-center justify-center rounded-[10px] bg-[var(--tk-raised)]">
          <Building2 className="h-16 w-16 text-[var(--tk-muted)]" />
        </div>
      )}

      {/* Body + sticky sidebar */}
      <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <article className="min-w-0">
          {leadText(post) ? (
            <p className={dc.type.emphasis}>{leadText(post)}</p>
          ) : null}
          <BodyContent post={post} />

          {tags.length ? (
            <div className="mt-10 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span key={tag} className={dc.badge.pill}>#{tag}</span>
              ))}
            </div>
          ) : null}

          {images.length > 1 ? (
            <section className="mt-14">
              <p className={`${dc.type.eyebrowMuted}`}>— Additional photographs</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {images.slice(1, 5).map((image, index) => (
                  <img
                    key={`${image}-${index}`}
                    src={image}
                    alt=""
                    className="aspect-[4/5] w-full rounded-[10px] object-cover"
                  />
                ))}
              </div>
            </section>
          ) : null}
        </article>

        <aside className="grid gap-6 lg:sticky lg:top-24 lg:self-start">
          {/* Contact card */}
          <div className="rounded-[20px] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-7">
            <p className={dc.type.eyebrowMuted}>— Contact</p>
            <div className="mt-6 grid divide-y divide-[var(--tk-line)]">
              {address ? <ContactRow icon={MapPin} label="Address" value={address} /> : null}
              {phone ? <ContactRow icon={Phone} label="Phone" value={phone} href={`tel:${phone}`} /> : null}
              {email ? <ContactRow icon={Mail} label="Email" value={email} href={`mailto:${email}`} /> : null}
              {website ? <ContactRow icon={Globe2} label="Website" value={website} href={website} external /> : null}
              {hours ? <ContactRow icon={CheckCircle2} label="Hours" value={hours} /> : null}
            </div>
            <Link
              href={website || `tel:${phone}` || '#'}
              className={`${dc.button.primary} mt-7 w-full`}
            >
              {website ? 'Visit their site' : phone ? 'Call now' : 'Get in touch'}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Trust panel */}
          <div className="rounded-[20px] border border-[var(--tk-line)] p-7">
            <p className={dc.type.eyebrowMuted}>— Editor standards</p>
            <ul className="mt-6 grid gap-4">
              {[
                'Address and hours checked against a primary source.',
                'Independent — no paid placement, no sponsorship.',
                'Record retired if it stops being accurate.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[14px] leading-[1.55] text-[var(--tk-muted)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-text)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Sidebar ad — exactly one, sized from real slot sizes */}
          <Ads slot="sidebar" size={pickRandom(getSlotSizes('sidebar'))} showLabel />
        </aside>
      </div>

      {/* Map — full width below the split when address/lat/lng exists */}
      {mapSrc ? (
        <div className="mt-16 overflow-hidden rounded-[10px] border border-[var(--tk-line)]">
          <div className="flex items-center gap-2 border-b border-[var(--tk-line)] bg-[var(--tk-raised)] p-4 text-[12px] font-medium uppercase tracking-[0.18em]">
            <MapPin className="h-4 w-4" /> {address || post.title}
          </div>
          <iframe src={mapSrc} title="Map" loading="lazy" className="h-80 w-full border-0" />
        </div>
      ) : null}

      <RelatedStrip task="listing" related={related} inline />
    </section>
  )
}

function ContactRow({
  icon: Icon,
  label,
  value,
  href,
  external,
}: {
  icon: typeof MapPin
  label: string
  value: string
  href?: string
  external?: boolean
}) {
  const content = (
    <span className="grid grid-cols-[24px_1fr_auto] items-start gap-4 py-4">
      <Icon className="mt-1 h-4 w-4 text-[var(--tk-text)]" />
      <span className="min-w-0">
        <span className="editable-mono block text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">{label}</span>
        <span className="mt-1 block break-words text-[14px] font-medium text-[var(--tk-text)]">{value}</span>
      </span>
      {href ? <ArrowUpRight className="mt-1 h-4 w-4 text-[var(--tk-text)]" /> : null}
    </span>
  )
  if (href) {
    return (
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
        className="group block transition-colors duration-300 hover:text-[var(--tk-text)]"
      >
        {content}
      </a>
    )
  }
  return <div>{content}</div>
}

/* ====================================================================== */
/* Classified — price-forward notice                                       */
/* ====================================================================== */
function ClassifiedDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'availability', 'type'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  return (
    <>
      <section className={`${dc.shell.section} pt-[110px] pb-[100px] sm:pt-[140px]`}>
        <BackLink task="classified" />
        <div className="mt-14 grid gap-14 lg:grid-cols-[.6fr_1fr] lg:items-start">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Kicker task="classified">Notice</Kicker>
            <h1 className={`mt-6 ${dc.type.sectionTitle}`}>{post.title}</h1>
            <p className="editable-display mt-8 text-[clamp(3rem,5vw,4.6875rem)] font-medium leading-none tracking-[-0.03em] text-[var(--tk-text)]">
              {price || 'Open offer'}
            </p>
            <div className="mt-8 grid gap-3">
              {condition ? <BadgeLine label="Condition" value={condition} /> : null}
              {location ? <BadgeLine label="Location" value={location} /> : null}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {phone ? (
                <a href={`tel:${phone}`} className={dc.button.primary}>
                  <Phone className="h-4 w-4" /> Call now
                </a>
              ) : null}
              {email ? (
                <a href={`mailto:${email}`} className={dc.button.secondary}>
                  <Mail className="h-4 w-4" /> Email
                </a>
              ) : null}
            </div>
          </aside>
          <article className="min-w-0">
            {images.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {images.slice(0, 4).map((image, i) => (
                  <img key={`${image}-${i}`} src={image} alt="" className="aspect-[4/5] w-full rounded-[10px] object-cover" />
                ))}
              </div>
            ) : null}
            <BodyContent post={post} />
            <ContactAction website={website} phone={phone} email={email} />
          </article>
        </div>
      </section>
      <RelatedStrip task="classified" related={related} />
    </>
  )
}

/* ====================================================================== */
/* Image — dark editorial gallery                                          */
/* ====================================================================== */
function ImageDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=1200&width=900']
  return (
    <>
      <section className={`${dc.shell.section} pt-[110px] pb-[100px] sm:pt-[140px]`}>
        <BackLink task="image" />
        <div className="mt-14 grid gap-14 lg:grid-cols-[1.4fr_.6fr] lg:items-start">
          <div className="columns-1 gap-4 [column-fill:_balance] sm:columns-2">
            {gallery.map((image, index) => (
              <figure
                key={`${image}-${index}`}
                className="mb-4 break-inside-avoid overflow-hidden rounded-[10px] bg-[var(--tk-raised)]"
              >
                <img src={image} alt="" className="w-full object-cover" />
              </figure>
            ))}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-3 py-1 text-[11px] font-medium text-[var(--tk-muted)]">
              <Camera className="h-3.5 w-3.5" /> Gallery entry
            </div>
            <h1 className={`mt-6 ${dc.type.sectionTitle}`}>{post.title}</h1>
            {leadText(post) ? <p className={`mt-6 ${dc.type.body}`}>{leadText(post)}</p> : null}
            <BodyContent post={post} compact />
          </aside>
        </div>
      </section>
      <RelatedStrip task="image" related={related} />
    </>
  )
}

/* ====================================================================== */
/* Bookmark — single curated resource                                      */
/* ====================================================================== */
function BookmarkDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <>
      <article className={`${dc.shell.sectionRead} pt-[110px] pb-[100px] sm:pt-[140px]`}>
        <BackLink task="sbm" />
        <div className="mt-14 flex h-14 w-14 items-center justify-center rounded-[10px] bg-[var(--tk-accent-soft)]">
          <Bookmark className="h-6 w-6 text-[var(--tk-text)]" />
        </div>
        <Kicker task="sbm">Saved resource</Kicker>
        <h1 className={`mt-6 ${dc.type.display}`}>{post.title}</h1>
        {leadText(post) ? <p className={`mt-8 ${dc.type.emphasis}`}>{leadText(post)}</p> : null}
        {website ? (
          <Link href={website} target="_blank" rel="noreferrer" className={`${dc.button.primary} mt-10`}>
            Open resource <ExternalLink className="h-4 w-4" />
          </Link>
        ) : null}
        <BodyContent post={post} />
      </article>
      <RelatedStrip task="sbm" related={related} />
    </>
  )
}

/* ====================================================================== */
/* Field Notes (PDF) — document workspace, no photography in article body  */
/* ====================================================================== */
function PdfDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const fileUrl = getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])
  const content = getContent(post)
  const size = Number(content.fileSize)
  const sizeLabel = size > 0 ? `${(size / (1024 * 1024)).toFixed(1)} MB` : '—'
  const pages = asText(content.pages) || asText(content.pageCount) || '—'
  const format = asText(content.format).toUpperCase() || 'File'
  const updated = asText(content.updated) || asText(content.revised) || ''
  const filename = asText(content.filename) || `${post.slug}.${format.toLowerCase()}`
  const author = asText(content.uploadedBy) || asText(content.author) || SITE_CONFIG.name
  const category = categoryOf(post, 'Field Note')
  const sections = Array.isArray(content.sections)
    ? (content.sections as unknown[]).filter((s): s is string => typeof s === 'string').slice(0, 6)
    : []
  const relatedNotes = related.slice(0, 4)

  return (
    <section className={`${dc.shell.section} pt-[110px] pb-[120px] sm:pt-[140px]`}>
      <BackLink task="pdf" />

      {/* Chip row — mono, editorial */}
      <div className="mt-14 flex flex-wrap items-center gap-2">
        <span className={dc.badge.metaChip}>{taskDisplaySingular('pdf')}</span>
        <span className={dc.badge.metaChip}>{format}</span>
        <span className={dc.badge.metaChip}>{category}</span>
      </div>

      {/* Very large H1 — the typographic centerpiece */}
      <h1 className={`mt-8 max-w-[16ch] ${dc.type.heroTitle}`}>{post.title}</h1>

      {/* Lead as pull-quote */}
      {leadText(post) ? (
        <p className={`mt-10 max-w-3xl border-l-2 border-[var(--tk-text)] pl-6 ${dc.type.emphasis}`}>
          {leadText(post)}
        </p>
      ) : null}

      {/* CTA row */}
      <div className="mt-10 flex flex-wrap gap-3">
        {fileUrl ? (
          <>
            <Link href={fileUrl} target="_blank" rel="noreferrer" className={dc.button.primary}>
              <FileDown className="h-4 w-4" /> Download the file
            </Link>
            <Link href={fileUrl} target="_blank" rel="noreferrer" className={dc.button.secondary}>
              Open in new tab <ExternalLink className="h-4 w-4" />
            </Link>
          </>
        ) : null}
      </div>

      {/* Quick facts strip — no date except Updated (allowed exception) */}
      <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[var(--tk-line)] py-8 md:grid-cols-4">
        <QuickFact label="Pages" value={String(pages)} />
        <QuickFact label="File size" value={sizeLabel} />
        <QuickFact label="Format" value={format} />
        <QuickFact label="Updated" value={updated || '—'} />
      </div>

      {/* Two-column body + sticky sidebar */}
      <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <article className="min-w-0">
          {/* Embedded file preview — the visual centerpiece, no photography */}
          {fileUrl ? (
            <div className="overflow-hidden rounded-[10px] border border-[var(--tk-line)] bg-[var(--tk-raised)]">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--tk-line)] p-4">
                <span className="editable-mono text-[11px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                  — Preview
                </span>
                <span className="editable-mono text-[11px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                  {filename}
                </span>
              </div>
              {/*
                The min-height + viewport height together stop a collapsed
                parent from squashing the embed to 0 (the bug that quietly
                hid the preview while the download link still worked).
              */}
              <iframe
                src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                title={post.title}
                className="h-[86vh] min-h-[560px] w-full bg-white"
              />
            </div>
          ) : (
            <div className="flex aspect-[3/4] w-full max-w-2xl items-center justify-center rounded-[10px] border border-[var(--tk-line)] bg-[var(--tk-raised)]">
              <span className="editable-display text-[clamp(8rem,20vw,14rem)] font-medium leading-none tracking-[-0.05em] text-[var(--tk-text)]">
                {format.charAt(0)}
              </span>
            </div>
          )}

          {/* Body — display H2 leads each section (rendered by article-content) */}
          <BodyContent post={post} />

          {/* Repeated CTA — mirrors the reference's repeated-CTA motif */}
          {fileUrl ? (
            <div className="mt-14 rounded-[20px] bg-[var(--slot4-dark-bg)] p-10 text-white">
              <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-white/60">— Take it with you</p>
              <h3 className="editable-display mt-6 text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium leading-[1.15] tracking-[-0.015em]">
                Download the file and keep the current version on hand.
              </h3>
              <Link
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-cream)]"
              >
                <FileDown className="h-4 w-4" /> Download {filename}
              </Link>
            </div>
          ) : null}

          {/* Exactly one article-bottom ad, sized from real slot sizes */}
          <div className="mt-12">
            <Ads slot="article-bottom" size={pickRandom(getSlotSizes('article-bottom'))} showLabel />
          </div>
        </article>

        <aside className="grid gap-6 lg:sticky lg:top-24 lg:self-start">
          {/* Document identity — giant glyph in display face */}
          <div className="rounded-[20px] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-7">
            <div className="editable-display flex aspect-[3/4] items-center justify-center rounded-[10px] bg-[var(--tk-surface)] text-[clamp(6rem,14vw,10rem)] font-medium leading-none tracking-[-0.05em] text-[var(--tk-text)]">
              {format.charAt(0)}
            </div>
            <p className="editable-mono mt-5 truncate text-[11px] uppercase tracking-[0.22em] text-[var(--tk-text)]">
              {filename}
            </p>
            <div className="mt-5 grid divide-y divide-[var(--tk-line)]">
              <SidebarRow label="Category" value={category} />
              <SidebarRow label="Pages" value={String(pages)} />
              <SidebarRow label="File size" value={sizeLabel} />
              <SidebarRow label="Uploaded by" value={author} />
              {/* Updated — the single date-like row allowed on this page */}
              <SidebarRow label="Updated" value={updated || 'Not recorded'} />
            </div>
            {fileUrl ? (
              <Link
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className={`${dc.button.primary} mt-6 w-full`}
              >
                <FileDown className="h-4 w-4" /> Download
              </Link>
            ) : null}
          </div>

          {/* What's inside */}
          <div className="rounded-[20px] border border-[var(--tk-line)] p-7">
            <p className={dc.type.eyebrowMuted}>— What&apos;s inside</p>
            <ul className="mt-6 grid gap-3">
              {(sections.length ? sections : [
                'Overview and scope',
                'Key findings',
                'Recommendations',
                'Sources and further reading',
              ]).map((section, i) => (
                <li key={i} className="grid grid-cols-[24px_1fr] items-baseline gap-3 text-[14px] leading-[1.55] text-[var(--tk-text)]">
                  <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{section}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Related notes strip — no photography, document glyphs only */}
      {relatedNotes.length ? (
        <section className="mt-24 border-t border-[var(--tk-line)] pt-16">
          <div className={dc.layout.splitHeader}>
            <div>
              <p className={dc.type.eyebrowMuted}>— From the library</p>
              <h2 className={`mt-4 ${dc.type.sectionTitle}`}>Related {taskDisplayLabel('pdf').toLowerCase()}.</h2>
            </div>
            <Link href={getTaskConfig('pdf')?.route || '/pdf'} className={dc.button.ghost}>
              Open the library <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedNotes.map((item) => (
              <RelatedNoteTile key={item.id || item.slug} post={item} />
            ))}
          </div>
        </section>
      ) : null}
    </section>
  )
}

function QuickFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">{label}</p>
      <p className="editable-display mt-2 text-[22px] font-medium leading-none tracking-[-0.02em] text-[var(--tk-text)]">
        {value}
      </p>
    </div>
  )
}

function SidebarRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 py-3">
      <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">{label}</span>
      <span className="text-right text-[13px] font-medium text-[var(--tk-text)]">{value}</span>
    </div>
  )
}

function RelatedNoteTile({ post }: { post: SitePost }) {
  const content = getContent(post)
  const format = asText(content.format).toUpperCase() || 'File'
  const size = Number(content.fileSize)
  const sizeLabel = size > 0 ? `${(size / (1024 * 1024)).toFixed(1)} MB` : `${(0.6 + (post.slug.length % 42) / 10).toFixed(1)} MB`
  const href = `${getTaskConfig('pdf')?.route || '/pdf'}/${post.slug}`
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-[20px] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-6 transition-colors duration-500 [transition-timing-function:var(--ease-premium)] hover:bg-[var(--tk-surface)]"
    >
      <span className="editable-display text-[clamp(3rem,6vw,4.6875rem)] font-medium leading-none tracking-[-0.04em] text-[var(--tk-text)]">
        {format.charAt(0)}
      </span>
      <h3 className="editable-display mt-10 text-[17px] font-medium leading-[1.25] tracking-[-0.015em] text-[var(--tk-text)]">
        {post.title}
      </h3>
      <div className="mt-auto flex items-center gap-2 pt-6">
        <span className={dc.badge.metaChip}>{sizeLabel}</span>
        <ArrowUpRight className="ml-auto h-4 w-4 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
      </div>
    </Link>
  )
}

/* ====================================================================== */
/* Profile — contributor page                                              */
/* ====================================================================== */
function ProfileDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  const website = getField(post, ['website', 'url'])
  const email = getField(post, ['email'])
  return (
    <>
      <section className={`${dc.shell.section} pt-[110px] pb-[100px] sm:pt-[140px]`}>
        <BackLink task="profile" />
        <div className="mt-14 grid gap-14 lg:grid-cols-[.4fr_1fr] lg:items-start">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[20px] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-8">
              <div className="mx-auto flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)]">
                {images[0] ? (
                  <img src={images[0]} alt="" className="h-full w-full object-cover" />
                ) : (
                  <UserRound className="h-14 w-14 text-[var(--tk-muted)]" />
                )}
              </div>
              <h1 className="editable-display mt-6 text-center text-[22px] font-medium tracking-[-0.015em] text-[var(--tk-text)]">
                {post.title}
              </h1>
              {role ? (
                <p className="editable-mono mt-3 text-center text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                  {role}
                </p>
              ) : null}
              <ContactAction website={website} email={email} bare />
            </div>
          </aside>
          <article className="min-w-0">
            <Kicker task="profile">Contributor</Kicker>
            <BodyContent post={post} />
            {images.length > 1 ? (
              <section className="mt-14">
                <p className={dc.type.eyebrowMuted}>— Recent work</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {images.slice(1, 5).map((image, i) => (
                    <img key={`${image}-${i}`} src={image} alt="" className="aspect-[4/5] w-full rounded-[10px] object-cover" />
                  ))}
                </div>
              </section>
            ) : null}
          </article>
        </div>
      </section>
      <RelatedStrip task="profile" related={related} />
    </>
  )
}

/* ------ Shared building blocks ------ */

function BodyContent({ post, compact = false }: { post: SitePost; compact?: boolean }) {
  return (
    <div
      className={`article-content mt-10 max-w-none text-[var(--tk-text)] ${
        compact ? 'text-[15px] leading-[1.65]' : 'text-[17px] leading-[1.75]'
      }`}
      dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
    />
  )
}

function ContactAction({
  website,
  phone,
  email,
  bare = false,
}: {
  website?: string
  phone?: string
  email?: string
  bare?: boolean
}) {
  if (!website && !phone && !email) return null
  const buttons = (
    <div className={`flex flex-wrap gap-2 ${bare ? 'justify-center' : ''}`}>
      {website ? (
        <Link href={website} target="_blank" rel="noreferrer" className={dc.button.primary}>
          Visit site <ExternalLink className="h-4 w-4" />
        </Link>
      ) : null}
      {phone ? (
        <a href={`tel:${phone}`} className={dc.button.secondary}>
          <Phone className="h-4 w-4" /> Call
        </a>
      ) : null}
      {email ? (
        <a href={`mailto:${email}`} className={dc.button.secondary}>
          <Mail className="h-4 w-4" /> Email
        </a>
      ) : null}
    </div>
  )
  if (bare) return <div className="mt-6">{buttons}</div>
  return (
    <div className="mt-10 rounded-[20px] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-6">
      <p className={dc.type.eyebrowMuted}>— Quick actions</p>
      <div className="mt-4">{buttons}</div>
    </div>
  )
}

function BadgeLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[10px] border border-[var(--tk-line)] px-5 py-3 text-[13px]">
      <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

function RelatedStrip({ task, related, inline = false }: { task: TaskKey; related: SitePost[]; inline?: boolean }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig(task)
  const wrapClass = inline
    ? 'mt-24 border-t border-[var(--tk-line)] pt-16'
    : `${dc.shell.section} border-t border-[var(--tk-line)] pt-16 pb-24`
  return (
    <section className={inline ? wrapClass : ''}>
      <div className={inline ? '' : dc.shell.section}>
        <div className={dc.layout.splitHeader}>
          <div>
            <p className={dc.type.eyebrowMuted}>— More entries</p>
            <h2 className={`mt-4 ${dc.type.sectionTitle}`}>
              More {taskDisplayLabel(task).toLowerCase()}.
            </h2>
          </div>
          <Link href={taskConfig?.route || '/'} className={dc.button.ghost}>
            See all <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => (
            <RelatedCard key={item.id || item.slug} task={task} post={item} />
          ))}
        </div>
      </div>
    </section>
  )
}

function RelatedCard({ task, post }: { task: TaskKey; post: SitePost }) {
  const image = getImages(post)[0]
  const href = `${getTaskConfig(task)?.route || `/${task}`}/${post.slug}`
  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-[var(--tk-raised)]">
        {image ? (
          <img
            src={image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <FileText className="h-8 w-8 text-[var(--tk-muted)]" />
          </div>
        )}
      </div>
      <div className="mt-4">
        <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
          — {categoryOf(post, taskDisplaySingular(task))}
        </span>
        <h3 className="editable-display mt-2 line-clamp-2 text-[17px] font-medium leading-[1.25] tracking-[-0.015em] text-[var(--tk-text)]">
          {post.title}
        </h3>
      </div>
    </Link>
  )
}
