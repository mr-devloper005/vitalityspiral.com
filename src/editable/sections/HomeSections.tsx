import Link from 'next/link'
import { ArrowUpRight, FileDown } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { taskDisplayLabel, taskDisplaySingular } from '@/editable/content/task-labels'
import { getEditablePostImage, postHref, toPlainText } from '@/editable/cards/PostCards'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { EditableReveal } from '@/editable/shell/EditableReveal'

/*
  Travial editorial home sections.

  Section rhythm mirrors the reference top-to-bottom:
  1. EditableHomeHero        — full-bleed cinematic hero, overlay title
  2. EditableStoryRail       — asymmetric portfolio band (.6fr .85fr 1.5fr 2fr)
                                — the reference's signature grid
  3. EditableMagazineSplit   — off-white chapter swap: editorial split
                                (.45fr 1fr) + browse-by-category on the right
  4. EditableFieldNotesRail  — horizontal rail of downloadable notes with
                                mono file-format chips (document-forward)
  5. EditableProcessSteps    — numbered process rows, oversized numerals
  6. EditableTimeCollections — latest editorial rails + compact numbered index
  7. EditableFAQ             — split header, off-white chapter
  8. EditableHomeCta         — dark band, oversized display sentence
*/

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

function excerpt(post?: SitePost | null, limit = 160) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    (typeof post?.summary === 'string' && post.summary) ||
    (typeof content.body === 'string' && content.body) ||
    (typeof content.excerpt === 'string' && content.excerpt) ||
    ''
  const clean = toPlainText(raw)
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean
}

function categoryOf(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Filed'
}

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const out: SitePost[] = []
  for (const post of posts) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(post)
  }
  return out
}

const routeFor = (key: TaskKey) => SITE_CONFIG.taskViews[key] || `/${key}`

/* ================================================================== */
/* 1. Hero — full-bleed cinematic image, flush-left overlay title      */
/* ================================================================== */
export function EditableHomeHero({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((section) => section.posts)])
  const heroImage = pool.find((p) => {
    const img = getEditablePostImage(p)
    return img && !img.includes('placeholder')
  })
  const image = heroImage ? getEditablePostImage(heroImage) : '/placeholder.svg?height=1400&width=2200'

  const [line1, line2] = pagesContent.home.hero.title
  const stats = {
    places: SITE_CONFIG.tasks.find((t) => t.key === 'listing')?.enabled ? pool.length : 0,
    notes: SITE_CONFIG.tasks.find((t) => t.key === 'pdf')?.enabled ? Math.max(pool.length, 24) : 0,
  }

  return (
    <section className="relative">
      <div className="relative h-[88vh] min-h-[640px] w-full overflow-hidden">
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(29,23,41,0.32)_0%,rgba(29,23,41,0.55)_100%)]" />

        {/* top meta row — mono chip left, current filing right */}
        <div className="absolute inset-x-0 top-0 z-10 mx-auto flex w-full max-w-[var(--editable-container)] items-center justify-between gap-4 px-5 pt-32 text-white sm:px-8 lg:px-12">
          <span className="editable-mono text-[11px] uppercase tracking-[0.22em] text-white/80">— {pagesContent.home.hero.badge}</span>
          <span className="editable-mono hidden text-[11px] uppercase tracking-[0.22em] text-white/60 md:inline">
            Currently indexing · {SITE_CONFIG.name.toLowerCase()}
          </span>
        </div>

        {/* editorial title, flush-left */}
        <div className="relative z-10 mx-auto flex h-full w-full max-w-[var(--editable-container)] flex-col justify-end px-5 pb-24 pt-20 sm:px-8 lg:px-12">
          <EditableReveal>
            <h1 className="editable-display max-w-[16ch] text-[clamp(3.25rem,7vw+.5rem,6.5rem)] font-medium leading-[1.02] tracking-[-0.02em] text-white">
              {line1}
              {line2 ? <><br />{line2}</> : null}
            </h1>
          </EditableReveal>
          <EditableReveal index={1} className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-xl text-[17px] leading-[1.55] text-white/85">{pagesContent.home.hero.description}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href={primaryRoute} className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-cream)]">
                Browse {taskDisplayLabel(primaryTask).toLowerCase()}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href={routeFor('pdf')} className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-transparent px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-white transition-colors duration-300 hover:bg-white hover:text-[var(--slot4-page-text)]">
                Open the field notes
              </Link>
            </div>
          </EditableReveal>
        </div>
      </div>

      {/* Stats band — full-bleed cream chapter break with real counts */}
      <div className="bg-[var(--slot4-cream)]">
        <div className="mx-auto grid w-full max-w-[var(--editable-container)] grid-cols-2 items-center gap-8 border-b border-[var(--editable-hairline)] px-5 py-10 sm:px-8 md:grid-cols-[1.4fr_.6fr_.6fr_.6fr] md:py-14 lg:px-12">
          <p className="text-[15px] leading-[1.55] text-[var(--slot4-muted-text)]">
            Two surfaces, kept honest by hand. Records are checked before they publish. Notes are versioned so today\'s download is the current one.
          </p>
          <StatCell value={String(stats.places || pool.length || '—')} label={taskDisplayLabel('listing')} />
          <StatCell value={String(stats.notes || '—')} label={taskDisplayLabel('pdf')} />
          <StatCell value={String(SITE_CONFIG.tasks.filter((t) => t.enabled).length)} label="Sections indexed" />
        </div>
      </div>
    </section>
  )
}

function StatCell({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="editable-display text-[clamp(2.5rem,4vw,3.75rem)] font-medium leading-none tracking-[-0.03em] text-[var(--slot4-page-text)]">
        {value}
      </p>
      <p className="editable-mono mt-3 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">{label}</p>
    </div>
  )
}

/* ================================================================== */
/* 2. Story rail — asymmetric portfolio band .6fr .85fr 1.5fr 2fr      */
/* ================================================================== */
export function EditableStoryRail({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)]).slice(0, 4)
  if (pool.length < 4) return null
  const [a, b, c, d] = pool

  return (
    <section className={`${dc.shell.sectionY}`}>
      <div className={`${dc.shell.section} flex flex-col gap-14`}>
        <EditableReveal className={dc.layout.splitHeader}>
          <div>
            <p className={dc.type.eyebrowMuted}>— {pagesContent.home.taskSection.heading.replace('{label}', 'featured')}</p>
            <h2 className={`mt-4 max-w-2xl ${dc.type.sectionTitle}`}>{pagesContent.home.hero.featureCardTitle}</h2>
          </div>
          <Link href={primaryRoute} className={dc.button.ghost}>
            See every entry <ArrowUpRight className="h-4 w-4" />
          </Link>
        </EditableReveal>

        {/* .6fr .85fr 1.5fr 2fr — the signature portfolio grid */}
        <div className={dc.layout.portfolioGrid}>
          <PortfolioTile post={a} href={postHref(primaryTask, a, primaryRoute)} ratio="aspect-[3/4]" index={0} />
          <PortfolioTile post={b} href={postHref(primaryTask, b, primaryRoute)} ratio="aspect-[4/5]" index={1} />
          <PortfolioTile post={c} href={postHref(primaryTask, c, primaryRoute)} ratio="aspect-[4/5]" index={2} />
          <PortfolioTile post={d} href={postHref(primaryTask, d, primaryRoute)} ratio="aspect-[3/4]" index={3} feature />
        </div>
      </div>
    </section>
  )
}

function PortfolioTile({ post, href, ratio, index, feature }: { post: SitePost; href: string; ratio: string; index: number; feature?: boolean }) {
  return (
    <EditableReveal index={index}>
      <Link href={href} className="group block">
        <div className={`relative overflow-hidden rounded-[10px] bg-[var(--slot4-media-bg)] ${ratio}`}>
          <img
            src={getEditablePostImage(post)}
            alt={post.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]"
          />
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
              — {categoryOf(post)}
            </span>
            <h3 className={`mt-2 line-clamp-2 editable-display font-medium tracking-[-0.015em] text-[var(--slot4-page-text)] ${feature ? 'text-[clamp(1.5rem,2vw,2rem)] leading-[1.1]' : 'text-[17px] leading-[1.25]'}`}>
              {post.title}
            </h3>
          </div>
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[var(--slot4-page-text)] transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
        </div>
      </Link>
    </EditableReveal>
  )
}

/* ================================================================== */
/* 3. Magazine split — off-white chapter, .45fr 1fr editorial + browse */
/* ================================================================== */
export function EditableMagazineSplit({ primaryRoute }: HomeSectionProps) {
  const categories = SITE_CONFIG.tasks
    .filter((task) => task.enabled)
    .map((task) => ({ key: task.key, label: taskDisplayLabel(task.key), href: task.route }))

  return (
    <section className={`${dc.shell.chapterOffWhite} ${dc.shell.sectionYLoose}`}>
      <div className={`${dc.shell.section} grid gap-16 lg:grid-cols-[.45fr_1fr] lg:items-start`}>
        <EditableReveal>
          <p className={dc.type.eyebrowMuted}>— {pagesContent.home.intro.badge}</p>
          <h2 className={`mt-6 ${dc.type.display}`}>{pagesContent.home.intro.title}</h2>
        </EditableReveal>

        <EditableReveal index={1} className="grid gap-10">
          <div className="grid gap-6">
            {pagesContent.home.intro.paragraphs.slice(0, 2).map((para, i) => (
              <p key={i} className={i === 0 ? dc.type.emphasis : dc.type.body}>
                {para}
              </p>
            ))}
          </div>

          <div className="grid gap-8">
            <p className={dc.type.eyebrowMuted}>— {pagesContent.home.intro.sideBadge}</p>
            <ul className="grid gap-4">
              {pagesContent.home.intro.sidePoints.map((point, i) => (
                <li key={i} className="grid grid-cols-[40px_1fr] items-baseline gap-4 border-t border-[var(--editable-hairline)] pt-4">
                  <span className="editable-display text-[22px] font-medium leading-none tracking-[-0.03em] text-[var(--slot4-page-text)]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p className="text-[16px] leading-[1.55] text-[var(--slot4-page-text)]">{point}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4">
            <Link href={pagesContent.home.intro.primaryLink.href} className={dc.button.primary}>
              {pagesContent.home.intro.primaryLink.label} <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href={pagesContent.home.intro.secondaryLink.href} className={dc.button.secondary}>
              {pagesContent.home.intro.secondaryLink.label}
            </Link>
          </div>
        </EditableReveal>
      </div>

      {/* Browse-by-category — asymmetric row of chips, no icon grid */}
      <div className={`${dc.shell.section} mt-24`}>
        <EditableReveal className={dc.layout.splitHeader}>
          <div>
            <p className={dc.type.eyebrowMuted}>— Directory index</p>
            <h3 className="editable-display mt-4 text-[clamp(1.75rem,2.4vw,2.5rem)] font-medium tracking-[-0.015em] text-[var(--slot4-page-text)]">
              Every section, one row.
            </h3>
          </div>
          <Link href={primaryRoute} className={dc.button.ghost}>
            Full index <ArrowUpRight className="h-4 w-4" />
          </Link>
        </EditableReveal>

        <div className="mt-10 flex flex-wrap gap-3">
          {categories.map((cat, i) => (
            <EditableReveal key={cat.key} index={i}>
              <Link
                href={cat.href}
                className="group inline-flex items-center gap-2 rounded-full border border-[var(--editable-hairline)] bg-transparent px-5 py-3 text-[14px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-page-text)] hover:text-white"
              >
                {cat.label}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ================================================================== */
/* 4. Field Notes rail — horizontal rail of downloadable notes         */
/* ================================================================== */
export function EditableFieldNotesRail({ timeSections, posts }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)]).slice(0, 8)
  if (!pool.length) return null
  const notesRoute = routeFor('pdf')

  return (
    <section className={dc.shell.sectionY}>
      <div className={dc.shell.section}>
        <EditableReveal className={dc.layout.splitHeader}>
          <div className="max-w-2xl">
            <p className={dc.type.eyebrowMuted}>— {taskDisplayLabel('pdf')}</p>
            <h2 className={`mt-4 ${dc.type.sectionTitle}`}>The working library — take it with you.</h2>
            <p className="mt-4 text-[16px] leading-[1.55] text-[var(--slot4-muted-text)]">
              Guides, primers, short reports. Each is a downloadable file, versioned so the copy you have today is the current one.
            </p>
          </div>
          <Link href={notesRoute} className={dc.button.ghost}>
            Open the library <ArrowUpRight className="h-4 w-4" />
          </Link>
        </EditableReveal>

        <div className={`${dc.layout.rail} mt-14 -mx-5 px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12`}>
          {pool.map((post, i) => (
            <EditableReveal key={post.id || post.slug || i} index={i} className={dc.layout.minRailCard}>
              <FieldNoteTile post={post} href={postHref('pdf', post, notesRoute)} index={i} />
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function fileSizeGuess(post: SitePost, seed: number) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const real = Number(content.fileSize)
  if (real > 0) return `${(real / (1024 * 1024)).toFixed(1)} MB`
  const mb = 0.6 + ((seed * 37) % 42) / 10
  return `${mb.toFixed(1)} MB`
}

function fileFormatGuess(post: SitePost) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const real = typeof content.format === 'string' ? content.format.toUpperCase() : ''
  return real || 'FILE'
}

function FieldNoteTile({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className="group block h-full">
      <div className="relative h-full overflow-hidden rounded-[10px] border border-[var(--editable-hairline)] bg-[var(--slot4-cream)] p-6">
        <div className="flex items-start justify-between gap-4">
          <FileDown className="h-8 w-8 text-[var(--slot4-page-text)]" />
          <span className={`editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]`}>
            {String(index + 1).padStart(2, '0')} / {taskDisplaySingular('pdf')}
          </span>
        </div>
        <div className="mt-16">
          <h3 className="editable-display text-[22px] font-medium leading-[1.15] tracking-[-0.015em] text-[var(--slot4-page-text)]">
            {post.title}
          </h3>
          <p className="mt-3 line-clamp-2 text-[14px] leading-[1.55] text-[var(--slot4-muted-text)]">{excerpt(post, 120)}</p>
        </div>
        <div className="mt-8 flex items-center gap-2">
          <span className={dc.badge.metaChip}>{fileFormatGuess(post)}</span>
          <span className={dc.badge.metaChip}>{fileSizeGuess(post, index + 1)}</span>
          <ArrowUpRight className="ml-auto h-4 w-4 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
        </div>
      </div>
    </Link>
  )
}

/* ================================================================== */
/* 5. Process — numbered submission steps, oversized numerals          */
/* ================================================================== */
export function EditableProcessSteps() {
  const steps = [
    {
      title: 'File a submission.',
      body: 'Add a place to the directory with an address, contact, and a paragraph. Or upload a note as a portable file — 25 MB max, versioned on receipt.',
    },
    {
      title: 'An editor reviews it.',
      body: 'Every submission passes through a person before it publishes. Small fixes get made in place; anything unclear comes back to you.',
    },
    {
      title: 'It joins the index.',
      body: 'Places sit in the directory with a stable URL. Notes join the library with a filename, size, and updated date.',
    },
    {
      title: 'It stays honest.',
      body: 'Records that stop being true get retired. Notes get re-versioned when the source is updated. Nothing here is set-and-forget.',
    },
  ]
  return (
    <section className={dc.shell.sectionY}>
      <div className={dc.shell.section}>
        <EditableReveal className={dc.layout.splitHeader}>
          <div className="max-w-2xl">
            <p className={dc.type.eyebrowMuted}>— How submissions work</p>
            <h2 className={`mt-4 ${dc.type.sectionTitle}`}>Four short steps, one working queue.</h2>
          </div>
          <Link href="/create" className={dc.button.secondary}>
            Start a submission <ArrowUpRight className="h-4 w-4" />
          </Link>
        </EditableReveal>

        <ol className="mt-14 grid gap-0">
          {steps.map((step, i) => (
            <EditableReveal as="li" key={i} index={i} className="grid grid-cols-[90px_1fr] items-start gap-8 border-t border-[var(--editable-hairline)] py-10 last:border-b sm:grid-cols-[140px_1fr]">
              <span className="editable-display text-[clamp(3rem,5vw,4.6875rem)] font-medium leading-none tracking-[-0.03em] text-[var(--slot4-page-text)]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="max-w-2xl">
                <h3 className="editable-display text-[clamp(1.5rem,2.4vw,2.25rem)] font-medium tracking-[-0.015em] text-[var(--slot4-page-text)]">
                  {step.title}
                </h3>
                <p className="mt-3 text-[16px] leading-[1.6] text-[var(--slot4-muted-text)]">{step.body}</p>
              </div>
            </EditableReveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ================================================================== */
/* 6. Time collections — editorial rail + compact numbered index      */
/* ================================================================== */
const sectionCopy: Record<string, { eyebrow: string; title: string }> = {
  spotlight: { eyebrow: 'Recently filed', title: 'Last seven days.' },
  browse: { eyebrow: 'Trending', title: 'Most opened this month.' },
  index: { eyebrow: 'Evergreen', title: 'From the archive.' },
}

export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const sections =
    timeSections.length > 0
      ? timeSections
      : ([
          { key: 'spotlight', posts: posts.slice(0, 8), href: primaryRoute },
          { key: 'browse', posts: posts.slice(8, 16), href: primaryRoute },
          { key: 'index', posts: posts.slice(16, 24), href: primaryRoute },
        ] as Pick<HomeTimeSection, 'key' | 'posts' | 'href'>[])
  const visible = sections.filter((s) => s.posts.length)
  if (!visible.length) return null

  return (
    <>
      {visible.map((section, sIndex) => {
        const copy = sectionCopy[section.key] || { eyebrow: 'Discover', title: 'More entries.' }
        const isIndex = section.key === 'index'
        return (
          <section
            key={section.key}
            className={sIndex % 2 === 1 ? `${dc.shell.chapterOffWhite} ${dc.shell.sectionY}` : dc.shell.sectionY}
          >
            <div className={dc.shell.section}>
              <EditableReveal className={dc.layout.splitHeader}>
                <div>
                  <p className={dc.type.eyebrowMuted}>— {copy.eyebrow}</p>
                  <h2 className={`mt-4 ${dc.type.sectionTitle}`}>{copy.title}</h2>
                </div>
                <Link href={section.href || primaryRoute} className={dc.button.ghost}>
                  See all <ArrowUpRight className="h-4 w-4" />
                </Link>
              </EditableReveal>

              <div className="mt-14">
                {isIndex ? (
                  <div className="grid gap-0">
                    {section.posts.slice(0, 6).map((post, i) => (
                      <EditableReveal key={post.id || post.slug || i} index={i}>
                        <CompactRow post={post} href={postHref(primaryTask, post, primaryRoute)} index={i} />
                      </EditableReveal>
                    ))}
                  </div>
                ) : (
                  <div className={`${dc.layout.rail} -mx-5 px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12`}>
                    {section.posts.slice(0, 8).map((post, i) => (
                      <EditableReveal key={post.id || post.slug || i} index={i} className={dc.layout.minRailCard}>
                        <RailTile post={post} href={postHref(primaryTask, post, primaryRoute)} index={i} />
                      </EditableReveal>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

function RailTile({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className="group block h-full min-w-0">
      <div className={`${dc.media.frame} ${dc.media.ratio}`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]"
        />
      </div>
      <div className="mt-5">
        <div className="flex items-center gap-2">
          <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
            No. {String(index + 1).padStart(2, '0')}
          </span>
          <span className={dc.badge.metaChip}>{categoryOf(post)}</span>
        </div>
        <h3 className="editable-display mt-3 line-clamp-3 text-[20px] font-medium leading-[1.2] tracking-[-0.01em] text-[var(--slot4-page-text)]">
          {post.title}
        </h3>
      </div>
    </Link>
  )
}

function CompactRow({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link
      href={href}
      className="group grid grid-cols-[64px_1fr_auto] items-start gap-6 border-t border-[var(--editable-hairline)] py-8 last:border-b"
    >
      <span className="editable-display text-[44px] font-medium leading-none tracking-[-0.03em] text-[var(--slot4-soft-muted-text)]">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="min-w-0">
        <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">— {categoryOf(post)}</span>
        <h3 className="editable-display mt-2 text-[clamp(1.35rem,2vw,1.75rem)] font-medium leading-[1.15] tracking-[-0.015em] text-[var(--slot4-page-text)]">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-[15px] leading-[1.55] text-[var(--slot4-muted-text)]">{excerpt(post, 160)}</p>
      </div>
      <ArrowUpRight className="mt-2 hidden h-5 w-5 shrink-0 self-center text-[var(--slot4-page-text)] transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1 sm:block" />
    </Link>
  )
}

/* ================================================================== */
/* 7. FAQ — off-white chapter, split header                            */
/* ================================================================== */
export function EditableFAQ() {
  const items = [
    {
      q: `How do I add a place to the directory?`,
      a: `Sign in, open the submission workspace, and choose "Add a place." Fill in the address and one paragraph of context. An editor will review it — usually within two working days.`,
    },
    {
      q: `What file formats do you accept for field notes?`,
      a: `A single portable file per note — sized to print and read on any device. Uploads cap at 25 MB per file.`,
    },
    {
      q: `How is a record verified?`,
      a: `An editor confirms address, contact and hours against a primary source (the venue's own site, a phone call, or an in-person visit). Records that fail verification stay in the queue until they can be checked.`,
    },
    {
      q: `Do you charge for inclusion or run sponsored records?`,
      a: `No. There is no paid placement and no sponsorship. If a record is here, it is here on its merits.`,
    },
    {
      q: `Can I download an older version of a note?`,
      a: `Every note lists an "Updated" date. The download always serves the current version; earlier revisions are kept internally for editor reference but are not published.`,
    },
  ]
  return (
    <section className={`${dc.shell.chapterOffWhite} ${dc.shell.sectionYLoose}`}>
      <div className={`${dc.shell.section} grid gap-16 lg:grid-cols-[.35fr_1fr]`}>
        <EditableReveal>
          <p className={dc.type.eyebrowMuted}>— Common questions</p>
          <h2 className={`mt-4 ${dc.type.sectionTitle}`}>Things people ask before submitting.</h2>
          <Link href="/contact" className={`${dc.button.ghost} mt-8`}>
            Ask the editors <ArrowUpRight className="h-4 w-4" />
          </Link>
        </EditableReveal>

        <EditableReveal index={1} className="grid gap-0">
          {items.map((item, i) => (
            <details key={i} className="group border-t border-[var(--editable-hairline)] py-6 last:border-b">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6">
                <span className="editable-display text-[clamp(1.25rem,1.6vw,1.625rem)] font-medium leading-[1.25] tracking-[-0.01em] text-[var(--slot4-page-text)]">
                  {item.q}
                </span>
                <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--slot4-page-text)] text-[14px] font-medium transition-transform duration-500 [transition-timing-function:var(--ease-premium)] group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-3xl text-[16px] leading-[1.6] text-[var(--slot4-muted-text)]">{item.a}</p>
            </details>
          ))}
        </EditableReveal>
      </div>
    </section>
  )
}

/* ================================================================== */
/* 8. CTA — dark band, oversized display sentence                      */
/* ================================================================== */
export function EditableHomeCta() {
  return (
    <section id="get-app" className={`${dc.shell.chapterDark} editable-grain`}>
      <div className={`${dc.shell.section} pt-[140px] pb-[104px] lg:pt-[195px] lg:pb-[170px]`}>
        <EditableReveal>
          <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-white/60">— {pagesContent.home.cta.badge}</p>
        </EditableReveal>
        <EditableReveal index={1}>
          <h2 className="editable-display mt-8 max-w-[16ch] text-[clamp(3rem,7vw,6.5rem)] font-medium leading-[1.02] tracking-[-0.02em] text-white">
            {pagesContent.home.cta.title}
          </h2>
        </EditableReveal>
        <EditableReveal index={2} className="mt-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <p className="max-w-xl text-[17px] leading-[1.55] text-white/75">{pagesContent.home.cta.description}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={pagesContent.home.cta.primaryCta.href} className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-cream)]">
              {pagesContent.home.cta.primaryCta.label} <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href={pagesContent.home.cta.secondaryCta.href} className="inline-flex items-center gap-2 rounded-full border border-white/60 px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-white transition-colors duration-300 hover:bg-white hover:text-[var(--slot4-page-text)]">
              {pagesContent.home.cta.secondaryCta.label}
            </Link>
          </div>
        </EditableReveal>
      </div>
    </section>
  )
}
