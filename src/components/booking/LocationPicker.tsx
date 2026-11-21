import { useCallback, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, MapPin } from 'lucide-react'
import { staticDestinations } from '@/services/propertyService'
import { useDismiss } from '@/hooks/useUi'
import { cn } from '@/lib/format'
import { segmentButton } from '@/lib/styles'
import { SearchSegment } from '@/components/ui/SearchSegment'

/**
 * Destination listbox. Only `active` destinations are selectable;
 * upcoming cities are visible as "Coming soon" so guests see the roadmap.
 */
export function LocationPicker({ value, onChange, error, appearance = 'field' }: { value: string; onChange: (slug: string) => void; error?: string; appearance?: 'field' | 'bar' }) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const id = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)

  const options = staticDestinations
  const selected = options.find((o) => o.slug === value)

  const openList = () => {
    setActiveIndex(Math.max(0, options.findIndex((o) => o.slug === value)))
    setOpen(true)
    requestAnimationFrame(() => listRef.current?.focus())
  }

  const choose = (i: number) => {
    const opt = options[i]
    if (!opt || opt.status !== 'active') return
    onChange(opt.slug)
    setOpen(false)
  }

  const onListKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(options.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      choose(activeIndex)
    } else if (e.key === 'Tab') setOpen(false)
  }

  return (
    <div ref={ref} className="relative min-w-0">
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openList())}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-invalid={!!error || undefined}
        aria-label={appearance === 'bar' ? `Location: ${selected?.city ?? 'not selected'}` : undefined}
        className={
          appearance === 'bar'
            ? segmentButton(open)
            : cn('flex w-full flex-col justify-center rounded-xl border bg-white px-4 py-2.5 text-left transition-colors hover:border-ink/40', error ? 'border-danger' : 'border-line', open && 'border-ink ring-4 ring-ink/5')
        }
      >
        {appearance === 'bar' ? (
          <SearchSegment icon={<MapPin className="size-4" />} label="Location" value={selected?.city} placeholder="Where to?" invalid={!!error} />
        ) : (
          <>
            <span className="flex items-center gap-1.5 text-[0.7rem] font-semibold tracking-[0.12em] text-muted uppercase">
              <MapPin className="size-3.5" aria-hidden /> Location
            </span>
            <span className={cn('truncate text-[0.95rem] font-medium', !selected && 'text-muted')}>{selected ? selected.city : 'Where to?'}</span>
          </>
        )}
      </button>
      {error && appearance === 'field' && (
        <p role="alert" className="mt-1.5 text-[0.8rem] font-medium text-danger">
          {error}
        </p>
      )}
      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label="Destinations"
          aria-activedescendant={`${id}-opt-${activeIndex}`}
          onKeyDown={onListKey}
          className="absolute top-[calc(100%+10px)] left-0 z-40 w-[min(320px,calc(100vw-2rem))] animate-pop-in rounded-2xl border border-line bg-white p-2 shadow-lift outline-none"
        >
          {options.map((o, i) => {
            const disabled = o.status !== 'active'
            return (
              <li
                key={o.slug}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={o.slug === value}
                aria-disabled={disabled || undefined}
                onClick={() => choose(i)}
                onMouseEnter={() => setActiveIndex(i)}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-xl px-3 py-2.5',
                  disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                  i === activeIndex && !disabled && 'bg-sand',
                  i === activeIndex && disabled && 'bg-sand/50',
                )}
              >
                <span className="min-w-0">
                  <span className={cn('block font-medium', disabled && 'text-muted')}>{o.city}</span>
                  <span className="block text-xs text-subtle">{o.state}</span>
                </span>
                {disabled ? (
                  <span className="rounded-full bg-sand px-2 py-0.5 text-[0.7rem] font-semibold text-muted">Coming soon</span>
                ) : (
                  o.slug === value && <Check className="size-4 text-accent-text" aria-hidden />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
