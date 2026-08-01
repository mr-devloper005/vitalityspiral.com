import Link from 'next/link'
import { ArrowUpRight, SearchX } from 'lucide-react'
import { cn } from '@/lib/utils'

type EmptyStateProps = {
  title?: string
  description?: string
  actionLabel?: string
  actionHref?: string
  className?: string
}

export function EmptyState({
  title = 'Nothing filed here yet.',
  description = 'When new entries land in this section, they show up right here.',
  actionLabel = 'Back to home',
  actionHref = '/',
  className,
}: EmptyStateProps) {
  return (
    <section className={cn('rounded-[20px] border border-dashed border-current/15 bg-current/[0.03] p-10 text-center', className)}>
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-current/20">
        <SearchX className="h-5 w-5" />
      </div>
      <h2 className="editable-display mt-6 text-[clamp(1.5rem,2vw,2rem)] font-medium tracking-[-0.015em]">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-[15px] leading-[1.6] text-current/65">{description}</p>
      <Link
        href={actionHref}
        className="editable-mono mt-8 inline-flex items-center gap-2 rounded-full border border-current/20 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-300 hover:bg-current hover:text-[var(--slot4-page-bg)]"
      >
        {actionLabel}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  )
}

export function TaskEmptyState({ taskLabel = 'entries', className }: { taskLabel?: string; className?: string }) {
  return (
    <EmptyState
      className={className}
      title={`No ${taskLabel} available yet`}
      description={`New ${taskLabel} from editors show up here as they are added. Layout stays ready even when the queue is empty.`}
      actionLabel="Explore the site"
      actionHref="/"
    />
  )
}

export function ContactSuccessState({ className }: { className?: string }) {
  return (
    <EmptyState
      className={className}
      title="Message received"
      description="Your note is in the editor inbox. Replies usually land within two working days."
      actionLabel="Return home"
      actionHref="/"
    />
  )
}
