import type { ReactNode } from 'react'
import { Loader2, Star } from 'lucide-react'
import { cn } from '@/lib/format'

/* ------------------------------ LoadingState ------------------------------ */

export function Spinner({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <span role="status" className={cn('inline-flex items-center gap-2 text-muted', className)}>
      <Loader2 className="size-5 animate-spin" aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-sand-deep/70', className)} aria-hidden />
}

export function LoadingState({ label = 'Loading', variant = 'page', className }: { label?: string; variant?: 'page' | 'inline' | 'cards'; className?: string }) {
  if (variant === 'cards') {
    return (
      <div className={cn('grid gap-5 sm:grid-cols-2 lg:grid-cols-4', className)} role="status" aria-label={label}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[4/3] rounded-2xl" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className={cn('grid place-items-center', variant === 'page' ? 'min-h-[50vh]' : 'py-10', className)}>
      <div className="flex flex-col items-center gap-3">
        <Spinner label={label} />
        <p className="text-sm text-muted">{label}…</p>
      </div>
    </div>
  )
}

/* ------------------------------- EmptyState ------------------------------- */

export function EmptyState({ icon, title, description, action, className }: { icon?: ReactNode; title: string; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center rounded-2xl border border-dashed border-line bg-sand/50 px-6 py-12 text-center', className)}>
      {icon && <div className="mb-4 grid size-12 place-items-center rounded-full bg-white text-ink shadow-soft">{icon}</div>}
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState
      title="Something went wrong"
      description={message}
      action={
        onRetry && (
          <button type="button" onClick={onRetry} className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white">
            Try again
          </button>
        )
      }
    />
  )
}

/* --------------------------------- Rating --------------------------------- */

export function Rating({ score, count, isPlaceholder, tone = 'dark', className }: { score: number; count?: number; isPlaceholder?: boolean; tone?: 'dark' | 'light'; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm', className)}>
      <Star className={cn('size-4 fill-current', tone === 'light' ? 'text-white' : 'text-accent')} aria-hidden />
      <span className="font-semibold">{score.toFixed(1)}</span>
      <span className={tone === 'light' ? 'text-white/75' : 'text-muted'}>
        {isPlaceholder ? '· New on Circle One' : count ? `· ${count} reviews` : ''}
      </span>
      <span className="sr-only">{`Rated ${score} out of 5`}</span>
    </span>
  )
}
