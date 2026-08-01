import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Filter, Search as SearchIcon } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { getMockPostsForTask } from '@/lib/mock-posts'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { toPlainText } from '@/editable/cards/PostCards'
import { pagesContent } from '@/editable/content/pages.content'
import { taskDisplayLabel } from '@/editable/content/task-labels'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export const revalidate = 3

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ')
const compactText = (value: unknown) =>
  typeof value === 'string' ? stripHtml(value).replace(/\s+/g, ' ').trim().toLowerCase() : ''
const getContent = (post: SitePost) =>
  post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
const compactRaw = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const getImage = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.find((item) => typeof item?.url === 'string')?.url : ''
  const images = Array.isArray(content.images)
    ? (content.images.find((item) => typeof item === 'string') as string | undefined)
    : ''
  return (
    media ||
    compactRaw(content.featuredImage) ||
    compactRaw(content.image) ||
    compactRaw(content.thumbnail) ||
    images ||
    ''
  )
}
const summaryOf = (post: SitePost) => {
  const content = getContent(post)
  return toPlainText(
    (typeof post.summary === 'string' && post.summary) ||
      compactRaw(content.description) ||
      compactRaw(content.excerpt) ||
      compactRaw(content.body) ||
      '',
  )
}

const matches = (post: SitePost, query: string, category: string, task: string) => {
  const content = getContent(post)
  const typeText = compactText(content.type)
  if (typeText === 'comment') return false
  const derivedTask = getPostTaskKey(post) || typeText
  if (task && derivedTask !== task) return false
  const categoryText = compactText(content.category)
  const tagsText = compactText(Array.isArray(post.tags) ? post.tags.join(' ') : '')
  if (category && !(categoryText || tagsText).includes(category)) return false
  if (!query) return true
  return [
    post.title,
    post.summary,
    content.description,
    content.body,
    content.excerpt,
    content.category,
    Array.isArray(post.tags) ? post.tags.join(' ') : '',
  ].some((value) => compactText(value).includes(query))
}

function SearchResultCard({ post, index }: { post: SitePost; index: number }) {
  const task = getPostTaskKey(post) as TaskKey | null
  const taskRoute = SITE_CONFIG.tasks.find((item) => item.key === task)?.route
  const href = `${taskRoute || `/${task || 'article'}`}/${post.slug}`
  const image = getImage(post)
  const summary = summaryOf(post)
  const taskLabel = task ? taskDisplayLabel(task) : 'Entry'

  return (
    <EditableReveal index={index}>
      <Link
        href={href}
        className="group grid gap-6 border-t border-[var(--editable-hairline)] py-8 first:border-t-0 sm:grid-cols-[.4fr_1fr] sm:items-start sm:gap-10"
      >
        {image ? (
          <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-[var(--slot4-media-bg)]">
            <img
              src={image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]"
            />
          </div>
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center rounded-[10px] bg-[var(--slot4-media-bg)]">
            <SearchIcon className="h-8 w-8 text-[var(--slot4-muted-text)]" />
          </div>
        )}
        <div className="min-w-0">
          <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
            — {taskLabel}
          </span>
          <h2 className="editable-display mt-3 text-[clamp(1.5rem,2.4vw,2.25rem)] font-medium leading-[1.1] tracking-[-0.015em] text-[var(--slot4-page-text)]">
            {post.title}
          </h2>
          {summary ? (
            <p className="mt-3 line-clamp-3 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">{summary}</p>
          ) : null}
          <span className="editable-mono mt-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-page-text)]">
            Open entry
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1 group-hover:-translate-y-1" />
          </span>
        </div>
      </Link>
    </EditableReveal>
  )
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }>
}) {
  const resolved = (await searchParams) || {}
  const query = (resolved.q || '').trim()
  const normalized = query.toLowerCase()
  const category = (resolved.category || '').trim().toLowerCase()
  const task = (resolved.task || '').trim().toLowerCase()
  const useMaster = resolved.master !== '0'
  const feed = await fetchSiteFeed(
    useMaster ? 1000 : 300,
    useMaster ? { fresh: true, category: category || undefined, task: task || undefined } : undefined,
  )
  const posts = feed?.posts?.length
    ? feed.posts
    : useMaster
      ? []
      : SITE_CONFIG.tasks.filter((item) => item.enabled).flatMap((item) => getMockPostsForTask(item.key))
  const results = posts.filter((post) => matches(post, normalized, category, task)).slice(0, normalized ? 80 : 36)
  const enabledTasks = SITE_CONFIG.tasks.filter((item) => item.enabled)
  const suggestedCategories = ['directory', 'library', 'journal', 'gallery'].slice(0, 4)

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className={`${dc.shell.section} pt-[110px] pb-[80px] sm:pt-[160px] sm:pb-[100px] lg:pt-[195px]`}>
          <EditableReveal>
            <p className={dc.type.eyebrowMuted}>— {pagesContent.search.hero.badge}</p>
            <h1 className={`mt-8 max-w-[18ch] ${dc.type.heroTitle}`}>{pagesContent.search.hero.title}</h1>
          </EditableReveal>

          {/* Prominent search field as the focal element */}
          <EditableReveal index={1}>
            <form action="/search" className="mt-14">
              <input type="hidden" name="master" value="1" />
              <div className="flex items-center gap-4 border-b border-[var(--slot4-page-text)] pb-4">
                <SearchIcon className="h-6 w-6 shrink-0 text-[var(--slot4-page-text)]" />
                <input
                  name="q"
                  defaultValue={query}
                  placeholder={pagesContent.search.hero.placeholder}
                  className="editable-display min-w-0 flex-1 bg-transparent text-[clamp(1.5rem,3vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.015em] text-[var(--slot4-page-text)] outline-none placeholder:text-[var(--slot4-soft-muted-text)]"
                />
                <button type="submit" className={dc.button.primary}>
                  Search <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>

              {/* Type filter chips + category input */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="editable-mono text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                  Narrow to
                </span>
                {enabledTasks.map((item) => {
                  const active = task === item.key
                  return (
                    <label
                      key={item.key}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[12px] font-medium tracking-[0.02em] transition-colors duration-300 ${
                        active
                          ? 'border-[var(--slot4-page-text)] bg-[var(--slot4-page-text)] text-white'
                          : 'border-[var(--editable-hairline)] text-[var(--slot4-page-text)] hover:bg-[var(--slot4-cream)]'
                      }`}
                    >
                      <input type="radio" name="task" value={item.key} defaultChecked={active} className="sr-only" />
                      {taskDisplayLabel(item.key)}
                    </label>
                  )
                })}
                <label className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-hairline)] px-4 py-2 text-[12px] font-medium tracking-[0.02em]">
                  <Filter className="h-3.5 w-3.5" />
                  <input
                    name="category"
                    defaultValue={category}
                    placeholder="or a category…"
                    className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[var(--slot4-soft-muted-text)]"
                  />
                </label>
              </div>
            </form>
          </EditableReveal>
        </section>

        {/* Results */}
        <section className={`${dc.shell.section} pb-[140px]`}>
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[var(--editable-hairline)] pt-8">
            <div>
              <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                {results.length} {results.length === 1 ? 'result' : 'results'}
              </p>
              <h2 className={`mt-3 ${dc.type.sectionTitle}`}>
                {query ? <>Results for &ldquo;{query}&rdquo;</> : pagesContent.search.resultsTitle}
              </h2>
            </div>
            <Link href="/" className={dc.button.ghost}>
              Back to home <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {results.length ? (
            <div className="mt-8 grid gap-0">
              {results.map((post, index) => (
                <SearchResultCard key={post.id || post.slug} post={post} index={index} />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-[20px] border border-dashed border-[var(--editable-hairline)] bg-[var(--slot4-warm)] p-10 text-center">
              <p className={dc.type.subhead}>Nothing indexed for that query.</p>
              <p className="mt-3 text-[15px] leading-[1.55] text-[var(--slot4-muted-text)]">
                Try one of these instead:
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {suggestedCategories.map((s) => (
                  <Link key={s} href={`/search?category=${s}`} className={dc.badge.pill}>
                    {s}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </EditableSiteShell>
  )
}
