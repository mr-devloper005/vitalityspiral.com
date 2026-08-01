import { cn } from '@/lib/utils'

type LoadingStateProps = {
  label?: string
  className?: string
}

function PulseBlock({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-[10px] bg-current/[0.06]', className)} />
}

export function PageLoadingState({ label = 'Loading', className }: LoadingStateProps) {
  return (
    <div
      className={cn('mx-auto w-full max-w-[var(--editable-container)] px-5 pt-[110px] pb-16 sm:px-8 sm:pt-[160px] lg:px-12', className)}
      aria-live="polite"
      aria-busy="true"
    >
      <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-current/50"><span aria-hidden="true">— </span><span>{label}</span></p>
      <PulseBlock className="mt-8 h-16 w-4/5 max-w-3xl" />
      <PulseBlock className="mt-6 h-5 w-2/3 max-w-2xl" />
      <div className="mt-14 grid gap-8 md:grid-cols-[.6fr_.85fr_1.5fr]">
        {[0, 1, 2].map((item) => (
          <div key={item}>
            <PulseBlock className="aspect-[4/5] w-full" />
            <PulseBlock className="mt-5 h-5 w-4/5" />
            <PulseBlock className="mt-3 h-4 w-3/5" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function CardGridLoadingState({ count = 6, className }: LoadingStateProps & { count?: number }) {
  return (
    <div className={cn('grid gap-8 sm:grid-cols-2 lg:grid-cols-3', className)} aria-live="polite" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>
          <PulseBlock className="aspect-[4/5] w-full" />
          <PulseBlock className="mt-5 h-5 w-4/5" />
          <PulseBlock className="mt-3 h-4 w-2/3" />
        </div>
      ))}
    </div>
  )
}

export function DetailLoadingState({ label = 'Loading entry', className }: LoadingStateProps) {
  return (
    <div
      className={cn('mx-auto grid w-full max-w-[var(--editable-container)] gap-14 px-5 pt-[110px] pb-16 sm:px-8 sm:pt-[160px] lg:grid-cols-[minmax(0,1fr)_380px] lg:px-12', className)}
      aria-live="polite"
      aria-busy="true"
    >
      <div>
        <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-current/50"><span aria-hidden="true">— </span><span>{label}</span></p>
        <PulseBlock className="mt-8 h-16 w-4/5" />
        <PulseBlock className="mt-5 aspect-[21/9] w-full" />
        <PulseBlock className="mt-8 h-4 w-full" />
        <PulseBlock className="mt-3 h-4 w-5/6" />
        <PulseBlock className="mt-3 h-4 w-2/3" />
      </div>
      <div className="grid gap-6">
        <PulseBlock className="h-64 w-full" />
        <PulseBlock className="h-40 w-full" />
      </div>
    </div>
  )
}
