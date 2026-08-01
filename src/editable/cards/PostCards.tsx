import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { editableDesignContract as dc, editablePalette as pal } from '@/editable/layouts/design-contract'

/*
  Editorial cards — Travial system.

  Four visually distinct card shapes (not four sizes of one card):

  - EditorialFeatureCard: full-bleed portrait media with overlay title, no
    border, generous whitespace. The reference's magazine-cover treatment.
  - RailPostCard: portrait media on top, small chip meta beneath, sized for
    horizontal snap rails.
  - CompactIndexCard: text-forward index row — oversized numeral, hairline
    top border, no media. An arrow slides in on hover.
  - ArticleListCard: horizontal row — 4/5 media left, editorial copy right,
    stacks on mobile.

  All hover behaviours match the reference: image scale to 1.04, arrow slide
  on the meta row, colour flip on the pill — no lift, no shadow.
*/

export function dedupeUrls(urls: Array<string | null | undefined>): string[] {
  return Array.from(
    new Set(
      urls
        .map((url) => (typeof url === 'string' ? url.trim() : ''))
        .filter((url) => url.length > 0),
    ),
  )
}

export function getEditablePostImage(post?: SitePost | null) {
  const media = Array.isArray(post?.media) ? post?.media : []
  const mediaUrl = media.find((item) => typeof item?.url === 'string' && item.url)?.url
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const images = Array.isArray(content.images) ? content.images : []
  const contentImage = images.find((url): url is string => typeof url === 'string' && Boolean(url))
  const logo = typeof content.logo === 'string' ? content.logo : ''
  return mediaUrl || contentImage || logo || '/placeholder.svg?height=900&width=1400'
}

export function toPlainText(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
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
}

export function getEditableExcerpt(post?: SitePost | null, limit = 150) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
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

export function getEditableCategory(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Filed'
}

export function postHref(task: TaskKey, post: SitePost, route = `/${task}`) {
  return `${route}/${post.slug}`
}

/* ------------------------------------------------------------------ */
/* Editorial feature card — full-bleed portrait with overlay title.   */
/* ------------------------------------------------------------------ */
export function EditorialFeatureCard({ post, href, label = 'Featured' }: { post: SitePost; href: string; label?: string }) {
  return (
    <Link href={href} className={`group block min-w-0 ${dc.motion.lift}`}>
      <div className={`${dc.media.frameFull} ${dc.media.ratioPortrait} lg:aspect-[3/4]`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(29,23,41,0.72)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-5 p-7 sm:p-9 lg:p-12">
          <span className="editable-mono text-[11px] font-medium uppercase tracking-[0.22em] text-white/80">— {label}</span>
          <h3 className="editable-display max-w-3xl text-[clamp(2rem,3.6vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.02em] text-white">
            {post.title}
          </h3>
          <p className="max-w-2xl text-[15px] leading-[1.55] text-white/80">{getEditableExcerpt(post, 170)}</p>
          <span className="editable-mono inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.22em] text-white">
            Read the entry
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
          </span>
        </div>
      </div>
    </Link>
  )
}

/* ------------------------------------------------------------------ */
/* Rail card — portrait media, small chip meta, no border.             */
/* ------------------------------------------------------------------ */
export function RailPostCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className={`group ${dc.layout.minRailCard} block min-w-0`}>
      <div className={`${dc.media.frame} ${dc.media.ratio}`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]"
        />
      </div>
      <div className="mt-5">
        <div className="flex items-center gap-3">
          <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
            No. {String(index + 1).padStart(2, '0')}
          </span>
          <span className={dc.badge.metaChip}>{getEditableCategory(post)}</span>
        </div>
        <h3 className="editable-display mt-3 line-clamp-3 text-[22px] font-medium leading-[1.15] tracking-[-0.01em] text-[var(--slot4-page-text)]">
          {post.title}
        </h3>
        <p className={`mt-3 line-clamp-2 text-[14px] leading-[1.55] ${pal.mutedText}`}>{getEditableExcerpt(post, 120)}</p>
        <span className="editable-mono mt-4 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-page-text)]">
          Read
          <ArrowUpRight className="h-3 w-3 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
        </span>
      </div>
    </Link>
  )
}

/* ------------------------------------------------------------------ */
/* Compact index card — text-forward, oversized numeral, hairline row.*/
/* ------------------------------------------------------------------ */
export function CompactIndexCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link
      href={href}
      className="group grid grid-cols-[64px_1fr_auto] items-start gap-6 border-t border-[var(--editable-border)] py-8 first:border-t-0"
    >
      <span className="editable-display text-[44px] font-medium leading-none tracking-[-0.03em] text-[var(--slot4-soft-muted-text)]">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="min-w-0">
        <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
          {getEditableCategory(post)}
        </span>
        <h3 className="editable-display mt-2 text-[clamp(1.35rem,2vw,1.75rem)] font-medium leading-[1.15] tracking-[-0.015em] text-[var(--slot4-page-text)]">
          {post.title}
        </h3>
        <p className={`mt-2 line-clamp-2 text-[15px] leading-[1.55] ${pal.mutedText}`}>{getEditableExcerpt(post, 140)}</p>
      </div>
      <span className="editable-mono hidden shrink-0 items-center gap-1 self-center text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-page-text)] sm:inline-flex">
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
      </span>
    </Link>
  )
}

/* ------------------------------------------------------------------ */
/* Article list card — horizontal editorial row.                       */
/* ------------------------------------------------------------------ */
export function ArticleListCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link
      href={href}
      className="group grid gap-6 border-t border-[var(--editable-border)] py-8 first:border-t-0 sm:grid-cols-[.4fr_1fr] sm:items-start sm:gap-10"
    >
      <div className={`${dc.media.frame} aspect-[4/5]`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]"
        />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
            Entry {String(index + 1).padStart(2, '0')}
          </span>
          <span className={dc.badge.metaChip}>{getEditableCategory(post)}</span>
        </div>
        <h2 className="editable-display mt-4 text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.06] tracking-[-0.015em] text-[var(--slot4-page-text)]">
          {post.title}
        </h2>
        <p className={`mt-4 line-clamp-3 text-[16px] leading-[1.6] ${pal.mutedText}`}>{getEditableExcerpt(post, 220)}</p>
        <span className="editable-mono mt-6 inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.22em] text-[var(--slot4-page-text)]">
          Continue reading
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
        </span>
      </div>
    </Link>
  )
}
