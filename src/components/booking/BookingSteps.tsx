import { Check } from 'lucide-react'
import { cn } from '@/lib/format'

const BOOKING_STEPS = ['Search', 'Stay', 'Details', 'Verify', 'Pay', 'Done'] as const
export type BookingStep = (typeof BOOKING_STEPS)[number]

/** Progress indicator: Search → Stay → Details → Verify → Pay → Done */
export function BookingSteps({ current }: { current: BookingStep }) {
  const currentIndex = BOOKING_STEPS.indexOf(current)
  return (
    <nav aria-label="Booking progress">
      <p className="mb-2 text-xs font-medium text-muted sm:hidden">
        Step {currentIndex + 1} of {BOOKING_STEPS.length} · <span className="text-ink">{current}</span>
      </p>
      <ol className="flex items-center gap-1.5 sm:gap-2">
        {BOOKING_STEPS.map((step, i) => {
          const done = i < currentIndex
          const active = i === currentIndex
          return (
            <li key={step} className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2" aria-current={active ? 'step' : undefined}>
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full text-[0.7rem] font-bold transition-colors sm:size-7 sm:text-xs',
                  done && 'bg-ink text-white',
                  active && 'bg-accent text-ink ring-4 ring-accent/20',
                  !done && !active && 'bg-sand text-subtle',
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : i + 1}
                <span className="sr-only">{done ? ' (completed)' : ''}</span>
              </span>
              <span className={cn('hidden truncate text-sm font-medium sm:block', active ? 'text-ink' : done ? 'text-ink/70' : 'text-subtle')}>{step}</span>
              {i < BOOKING_STEPS.length - 1 && <span className={cn('h-px min-w-2 flex-1', done ? 'bg-ink' : 'bg-line')} aria-hidden />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
