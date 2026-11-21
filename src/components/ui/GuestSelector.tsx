import { useCallback, useId, useRef, useState } from 'react'
import { Minus, Plus, Users } from 'lucide-react'
import { cn, plural } from '@/lib/format'
import { bookingConfig } from '@/config/booking'
import { useDismiss } from '@/hooks/useUi'
import { segmentButton } from '@/lib/styles'
import { SearchSegment } from './SearchSegment'

/** Accessible +/- number control. Reused for guests, beds and event seats. */
export function Stepper({ value, onChange, min = 1, max, label, unit }: { value: number; onChange: (n: number) => void; min?: number; max: number; label: string; unit?: string }) {
  return (
    <div className="flex items-center gap-3" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="grid size-10 place-items-center rounded-full border border-line transition-colors hover:border-ink disabled:opacity-30 disabled:hover:border-line"
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <Minus className="size-4" />
      </button>
      <output className="min-w-8 text-center text-base font-semibold tabular-nums" aria-live="polite">
        {value}
        {unit && <span className="sr-only"> {unit}</span>}
      </output>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="grid size-10 place-items-center rounded-full border border-line transition-colors hover:border-ink disabled:opacity-30 disabled:hover:border-line"
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}

export function GuestSelector({ value, onChange, error, appearance = 'field', className }: { value: number; onChange: (n: number) => void; error?: string; appearance?: 'bar' | 'field'; className?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)

  return (
    <div ref={ref} className={cn('relative min-w-0', className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        aria-invalid={!!error || undefined}
        aria-label={appearance === 'bar' ? `Guests: ${plural(value, 'guest')}` : undefined}
        className={
          appearance === 'bar'
            ? segmentButton(open)
            : cn('flex w-full flex-col justify-center rounded-xl border bg-white px-4 py-2.5 text-left transition-colors hover:border-ink/40', error ? 'border-danger' : 'border-line', open && 'border-ink ring-4 ring-ink/5')
        }
      >
        {appearance === 'bar' ? (
          <SearchSegment icon={<Users className="size-4" />} label="Guests" value={plural(value, 'guest')} placeholder="Add guests" invalid={!!error} />
        ) : (
          <>
            <span className="flex items-center gap-1.5 text-[0.7rem] font-semibold tracking-[0.12em] text-muted uppercase">
              <Users className="size-3.5" aria-hidden /> Guests
            </span>
            <span className="text-[0.95rem] font-medium">{plural(value, 'guest')}</span>
          </>
        )}
      </button>
      {error && appearance === 'field' && (
        <p role="alert" className="mt-1.5 text-[0.8rem] font-medium text-danger">
          {error}
        </p>
      )}
      {open && (
        <div id={`${id}-panel`} role="dialog" aria-label="Guests" className="absolute top-[calc(100%+10px)] right-0 z-40 w-[min(320px,calc(100vw-2rem))] animate-pop-in rounded-2xl border border-line bg-white p-5 shadow-lift">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold">Guests</p>
              <p className="text-sm text-muted">Ages {bookingConfig.minGuestAge}+</p>
            </div>
            <Stepper value={value} onChange={onChange} min={1} max={bookingConfig.maxGuests} label="Guests" />
          </div>
          <p className="mt-4 border-t border-line pt-4 text-[0.8rem] leading-relaxed text-muted">
            Dorms are booked per bed (one guest per bed). Private rooms sleep up to 2. Groups over {bookingConfig.maxGuests}? Contact us for group rates.
          </p>
          <button type="button" onClick={close} className="mt-4 w-full rounded-full bg-ink py-2.5 text-sm font-semibold text-white">
            Done
          </button>
        </div>
      )}
    </div>
  )
}
