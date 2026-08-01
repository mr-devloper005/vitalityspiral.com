import Link from 'next/link'
import { ArrowUpRight, ChevronDown, FileDown, Globe, Image as ImageIcon, MapPin, Phone, Search, ShieldCheck, UserRound } from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts, buildPostUrl } from '@/lib/task-data'
import { dedupeUrls } from '@/editable/cards/PostCards'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { taskDisplayLabel, taskDisplaySingular } from '@/editable/content/task-labels'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

const getContent = (post: SitePost) =>
  post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media)
    ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url))
    : []
  const images = Array.isArray(content.images)
    ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url))
    : []
  const image = asText(content.image) || asText(content.featuredImage) || asText(content.thumbnail)
  const logo = asText(content.logo)
  return dedupeUrls([...media, ...images, ...(isUrl(image) ? [image] : []), ...(isUrl(logo) ? [logo] : [])]).slice(0, 8)
}

const placeholder = '/placeholder.svg?height=1200&width=900'
const getImage = (post: SitePost) => getImages(post)[0] || placeholder
const getCategory = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback

const stripHtml = (value: string) =>
  value
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const getSummary = (post: SitePost) =>
  stripHtml(post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || asText(getContent(post).body))
const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}
const cleanDomain = (value: string) => value.replace(/^https?:\/\//, '').replace(/\/$/, '')

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

// Per-task layout signature — Places gets a horizontal record list, Field
// Notes gets a document-forward grid, gallery uses masonry. Each surface reads
// distinctly, not four sizes of one grid.
const taskGrid: Record<TaskKey, string> = {
  article: 'grid gap-0',
  listing: 'grid gap-0',
  classified: 'grid gap-6 md:grid-cols-2 xl:grid-cols-3',
  image: 'columns-1 gap-6 [column-fill:_balance] sm:columns-2 xl:columns-3',
  sbm: 'grid gap-6 md:grid-cols-2 xl:grid-cols-3',
  pdf: 'grid gap-6 md:grid-cols-2 lg:grid-cols-3',
  profile: 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return (
    <TaskArchiveView
      task={task}
      posts={posts}
      pagination={pagination}
      category={category}
      basePath={basePath || taskConfig?.route || `/${task}`}
    />
  )
}

export function TaskArchiveView({
  task,
  posts,
  pagination,
  category,
  basePath,
}: {
  task: TaskKey
  posts: SitePost[]
  pagination: SiteFeedPagination
  category: string
  basePath: string
}) {
  const voice = taskPageVoices[task]
  const theme = getTaskTheme(task)
  const page = pagination.page || 1
  const label = taskDisplayLabel(task)
  const singular = taskDisplaySingular(task)
  const categoryLabel =
    category === 'all' ? 'All categories' : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        {/* Editorial archive header — split, oversized display, meta row */}
        <header className={`${dc.shell.section} pt-[110px] pb-[64px] sm:pt-[140px] sm:pb-[80px] lg:pt-[170px]`}>
          <EditableReveal>
            <div className="flex items-center gap-3">
              <span className={dc.type.eyebrowMuted}>— {theme.kicker}</span>
              <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-soft-muted-text)]">
                {label}
              </span>
            </div>
            <h1 className={`mt-8 max-w-[16ch] ${dc.type.heroTitle}`}>{voice?.headline || `Browse ${label.toLowerCase()}.`}</h1>
          </EditableReveal>

          <EditableReveal index={1} className="mt-10 grid gap-10 lg:grid-cols-[.6fr_1fr] lg:items-end">
            <p className="max-w-xl text-[17px] leading-[1.6] text-[var(--tk-muted)]">
              {voice?.description || theme.note}
            </p>
            {voice?.chips?.length ? (
              <div className="flex flex-wrap gap-2 lg:justify-end">
                {voice.chips.map((chip) => (
                  <span
                    key={chip}
                    className="editable-mono inline-flex items-center rounded-full border border-[var(--tk-line)] bg-transparent px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-[var(--tk-muted)]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            ) : null}
          </EditableReveal>

          <EditableReveal
            index={2}
            className="mt-14 flex flex-col gap-4 border-t border-[var(--tk-line)] pt-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="editable-mono text-[12px] uppercase tracking-[0.18em] text-[var(--tk-muted)]">
              <span className="font-medium text-[var(--tk-text)]">
                {posts.length} {posts.length === 1 ? singular.toLowerCase() : label.toLowerCase()}
              </span>{' '}
              · {categoryLabel}
            </p>
            <form action={basePath} className="flex items-center gap-3">
              <div className="relative">
                <select
                  name="category"
                  defaultValue={category}
                  className="h-11 appearance-none rounded-full border border-[var(--tk-line)] bg-transparent pl-5 pr-10 text-[13px] font-medium text-[var(--tk-text)] outline-none transition-colors duration-300 focus:border-[var(--tk-text)]"
                  aria-label={voice?.filterLabel || 'Filter category'}
                >
                  <option value="all">All categories</option>
                  {CATEGORY_OPTIONS.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tk-muted)]" />
              </div>
              <button
                className={`${dc.button.primary} !py-2.5 !text-[13px]`}
              >
                Apply
              </button>
            </form>
          </EditableReveal>
        </header>

        <section className={`${dc.shell.section} pb-[140px]`}>
          {posts.length ? (
            <div className={taskGrid[task]}>
              {posts.map((post, index) => (
                <EditableReveal
                  key={post.id || post.slug}
                  index={index}
                  className={task === 'image' ? 'mb-6 break-inside-avoid' : ''}
                >
                  <ArchivePostCard post={post} task={task} basePath={basePath} index={index} />
                </EditableReveal>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-xl rounded-[20px] border border-dashed border-[var(--tk-line)] bg-[var(--tk-raised)] px-8 py-16 text-center">
              <Search className="mx-auto h-6 w-6 text-[var(--tk-muted)]" />
              <h2 className="editable-display mt-5 text-[clamp(1.5rem,2vw,2rem)] font-medium tracking-[-0.015em] text-[var(--tk-text)]">
                Nothing filed here yet.
              </h2>
              <p className="mt-3 text-[15px] leading-[1.55] text-[var(--tk-muted)]">
                Try another category, or check back after new {label.toLowerCase()} join the index.
              </p>
            </div>
          )}

          {posts.length ? (
            <nav className="mt-16 flex items-center justify-center gap-3 text-[13px]">
              {pagination.hasPrevPage ? (
                <Link
                  href={pageHref(basePath, category, page - 1)}
                  className="rounded-full border border-[var(--tk-line)] px-5 py-2.5 font-medium tracking-[0.02em] transition-colors duration-300 hover:bg-[var(--tk-text)] hover:text-[var(--tk-on-accent)]"
                >
                  Previous
                </Link>
              ) : null}
              <span className="editable-mono px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                Page {page} of {pagination.totalPages || 1}
              </span>
              {pagination.hasNextPage ? (
                <Link
                  href={pageHref(basePath, category, page + 1)}
                  className="rounded-full border border-[var(--tk-line)] px-5 py-2.5 font-medium tracking-[0.02em] transition-colors duration-300 hover:bg-[var(--tk-text)] hover:text-[var(--tk-on-accent)]"
                >
                  Next
                </Link>
              ) : null}
            </nav>
          ) : null}
        </section>
      </main>
    </EditableSiteShell>
  )
}

function ArchivePostCard({ post, task, basePath, index }: { post: SitePost; task: TaskKey; basePath: string; index: number }) {
  const href = `${basePath}/${post.slug}` || buildPostUrl(task, post.slug)
  if (task === 'listing') return <PlaceRow post={post} href={href} index={index} />
  if (task === 'classified') return <ClassifiedTile post={post} href={href} />
  if (task === 'image') return <GalleryTile post={post} href={href} index={index} />
  if (task === 'sbm') return <ShelfTile post={post} href={href} index={index} />
  if (task === 'pdf') return <FieldNoteTile post={post} href={href} index={index} />
  if (task === 'profile') return <ContributorTile post={post} href={href} />
  return <ArticleRow post={post} href={href} index={index} />
}

/* ------------------------------ Article row ---------------------------- */
function ArticleRow({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const category = getCategory(post, 'Journal')
  return (
    <Link
      href={href}
      className="group grid gap-6 border-t border-[var(--tk-line)] py-8 first:border-t-0 sm:grid-cols-[.4fr_1fr] sm:gap-10"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-[var(--tk-raised)]">
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]"
        />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
            — {category} · No. {String(index + 1).padStart(2, '0')}
          </span>
        </div>
        <h2 className="editable-display mt-3 text-[clamp(1.75rem,2.6vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.015em] text-[var(--tk-text)]">
          {post.title}
        </h2>
        <p className="mt-3 line-clamp-3 text-[16px] leading-[1.6] text-[var(--tk-muted)]">{getSummary(post)}</p>
        <span className="editable-mono mt-6 inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.22em] text-[var(--tk-text)]">
          Continue reading
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
        </span>
      </div>
    </Link>
  )
}

/* ------------------------------- Place row ----------------------------- */
function PlaceRow({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const location = getField(post, ['location', 'address', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const website = getField(post, ['website', 'url'])
  const verified = Boolean(getField(post, ['verified', 'trusted']))
  return (
    <Link
      href={href}
      className="group grid gap-6 border-t border-[var(--tk-line)] py-8 first:border-t-0 md:grid-cols-[100px_1fr_auto] md:items-start md:gap-10"
    >
      <div className="relative hidden aspect-square overflow-hidden rounded-[10px] bg-[var(--tk-raised)] md:block">
        {image ? (
          <img
            src={image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]"
          />
        ) : null}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
            — Record {String(index + 1).padStart(3, '0')}
          </span>
          {verified ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--tk-text)] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--tk-text)]">
              <ShieldCheck className="h-3 w-3" /> Verified
            </span>
          ) : null}
        </div>
        <h2 className="editable-display mt-3 text-[clamp(1.5rem,2.4vw,2.25rem)] font-medium leading-[1.1] tracking-[-0.015em] text-[var(--tk-text)]">
          {post.title}
        </h2>
        <p className="mt-2 line-clamp-2 text-[15px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
        <div className="mt-4 flex flex-wrap gap-4 text-[13px] font-medium text-[var(--tk-muted)]">
          {location ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {location}
            </span>
          ) : null}
          {phone ? (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" /> {phone}
            </span>
          ) : null}
          {website ? (
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" /> {cleanDomain(website)}
            </span>
          ) : null}
        </div>
      </div>
      <ArrowUpRight className="hidden h-5 w-5 shrink-0 self-center text-[var(--tk-text)] transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1 md:block" />
    </Link>
  )
}

/* ---------------------------- Classified tile -------------------------- */
function ClassifiedTile({ post, href }: { post: SitePost; href: string }) {
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'type', 'availability'])
  return (
    <Link href={href} className="group flex h-full flex-col border-t border-[var(--tk-line)] py-6">
      <div className="flex items-start justify-between gap-4">
        <span className="editable-display text-[clamp(2rem,3vw,2.75rem)] font-medium leading-none tracking-[-0.03em] text-[var(--tk-text)]">
          {price || 'Open offer'}
        </span>
        {condition ? (
          <span className="editable-mono rounded-[3px] bg-[var(--tk-accent-soft)] px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--tk-text)]">
            {condition}
          </span>
        ) : null}
      </div>
      <h2 className="editable-display mt-5 text-[20px] font-medium leading-[1.2] tracking-[-0.015em] text-[var(--tk-text)]">
        {post.title}
      </h2>
      <p className="mt-3 line-clamp-3 flex-1 text-[15px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
      <div className="mt-6 flex items-center justify-between border-t border-[var(--tk-line)] pt-4 text-[12px] font-medium text-[var(--tk-muted)]">
        <span className="inline-flex items-center gap-1.5">
          {location ? (
            <>
              <MapPin className="h-3.5 w-3.5" /> {location}
            </>
          ) : (
            'Details inside'
          )}
        </span>
        <ArrowUpRight className="h-4 w-4 text-[var(--tk-text)] transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
      </div>
    </Link>
  )
}

/* ------------------------------ Gallery tile --------------------------- */
function GalleryTile({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const ratio = index % 3 === 0 ? 'aspect-[3/4]' : 'aspect-[4/5]'
  return (
    <Link href={href} className="group block break-inside-avoid">
      <div className={`relative overflow-hidden rounded-[10px] bg-[var(--tk-raised)] ${ratio}`}>
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(29,23,41,0.75))] opacity-0 transition-opacity duration-500 [transition-timing-function:var(--ease-premium)] group-hover:opacity-100" />
        <div className="absolute inset-x-0 bottom-0 p-5 opacity-0 transition-opacity duration-500 [transition-timing-function:var(--ease-premium)] group-hover:opacity-100">
          <h2 className="editable-display line-clamp-2 text-[18px] font-medium leading-[1.15] tracking-[-0.015em] text-white">
            {post.title}
          </h2>
        </div>
      </div>
    </Link>
  )
}

/* ------------------------------ Shelf tile ----------------------------- */
function ShelfTile({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <Link href={href} className="group flex h-full gap-5 border-t border-[var(--tk-line)] py-6">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[3px] bg-[var(--tk-accent-soft)] text-[var(--tk-text)]">
        <Globe className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
          Saved · {String(index + 1).padStart(2, '0')}
        </span>
        <h2 className="editable-display mt-2 text-[18px] font-medium leading-[1.2] tracking-[-0.015em] text-[var(--tk-text)]">
          {post.title}
        </h2>
        <p className="mt-2 line-clamp-2 text-[14px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
        {website ? (
          <p className="editable-mono mt-3 truncate text-[11px] uppercase tracking-[0.18em] text-[var(--tk-text)]">
            → {cleanDomain(website)}
          </p>
        ) : null}
      </div>
    </Link>
  )
}

/* --------------------------- Field Note tile --------------------------- */
function FieldNoteTile({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const category = getCategory(post, 'Field Note')
  const content = getContent(post)
  const format = asText(content.format).toUpperCase() || 'File'
  const size = Number(content.fileSize)
  const sizeLabel = size > 0 ? `${(size / (1024 * 1024)).toFixed(1)} MB` : `${(0.6 + ((index * 37) % 42) / 10).toFixed(1)} MB`
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-[20px] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-6 transition-colors duration-500 [transition-timing-function:var(--ease-premium)] hover:bg-[var(--tk-surface)]"
    >
      <div className="flex items-start justify-between gap-4">
        <FileDown className="h-8 w-8 text-[var(--tk-text)]" />
        <span className="editable-mono rounded-[3px] bg-white px-2 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--tk-muted)]">
          {category}
        </span>
      </div>
      <h2 className="editable-display mt-16 text-[22px] font-medium leading-[1.15] tracking-[-0.015em] text-[var(--tk-text)]">
        {post.title}
      </h2>
      <p className="mt-3 line-clamp-3 flex-1 text-[14px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
      <div className="mt-6 flex items-center gap-2">
        <span className={dc.badge.metaChip}>{format}</span>
        <span className={dc.badge.metaChip}>{sizeLabel}</span>
        <ArrowUpRight className="ml-auto h-4 w-4 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
      </div>
    </Link>
  )
}

/* --------------------------- Contributor tile -------------------------- */
function ContributorTile({ post, href }: { post: SitePost; href: string }) {
  const avatar = getImages(post)[0]
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  return (
    <Link href={href} className="group flex flex-col items-start gap-5 border-t border-[var(--tk-line)] py-8">
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-[var(--tk-line)] bg-[var(--tk-raised)]">
        {avatar ? (
          <img src={avatar} alt="" className="h-full w-full object-cover" />
        ) : (
          <UserRound className="h-10 w-10 text-[var(--tk-muted)]" />
        )}
      </div>
      <div>
        <h2 className="editable-display text-[18px] font-medium tracking-[-0.015em] text-[var(--tk-text)]">
          {post.title}
        </h2>
        {role ? (
          <p className="editable-mono mt-1.5 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
            {role}
          </p>
        ) : null}
        <p className="mt-3 line-clamp-2 text-[14px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
      </div>
      <span className="editable-mono inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-text)]">
        View
        <ArrowUpRight className="h-3 w-3 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
      </span>
    </Link>
  )
}

// (ImageIcon reserved for future gallery ornamentation; keep the import.)
void ImageIcon
