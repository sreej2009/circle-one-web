import { useCallback, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { CalendarCheck2, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { SearchSegment } from './SearchSegment'
import { addDays, compareISO, formatDay, formatMonth, nightsBetween, parseISODate, toISODate, todayISO } from '@/lib/dates'
import { cn, plural } from '@/lib/format'
import { bookingConfig } from '@/config/booking'
import { useDismiss, useMediaQuery } from '@/hooks/useUi'
import { Drawer } from './Modal'
import { Button } from './Button'

export interface DateRange {
  checkIn: string
  checkOut: string
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

function monthMatrix(year: number, month: number): (string | null)[] {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7 // Monday-first
  const days = new Date(year, month + 1, 0).getDate()
  const cells: (string | null)[] = Array(offset).fill(null)
  for (let d = 1; d <= days; d++) cells.push(toISODate(new Date(year, month, d)))
  while (cells.length % 7) cells.push(null)
  return cells
}

/** Two-month (desktop) / one-month (mobile) range calendar with keyboard support. */
export function RangeCalendar({ value, onChange, months = 2 }: { value: DateRange; onChange: (r: DateRange) => void; months?: 1 | 2 }) {
  const today = todayISO()
  const maxDate = addDays(today, bookingConfig.bookingWindowDays)
  const initial = parseISODate(value.checkIn) ?? new Date()
  const [view, setView] = useState({ y: initial.getFullYear(), m: initial.getMonth() })
  const [hover, setHover] = useState<string | null>(null)
  const [focusDate, setFocusDate] = useState(value.checkIn || today)
  const gridRef = useRef<HTMLDivElement>(null)

  const selectingCheckout = !!value.checkIn && !value.checkOut
  const canPrev = view.y > new Date().getFullYear() || (view.y === new Date().getFullYear() && view.m > new Date().getMonth())

  const pick = (iso: string) => {
    if (compareISO(iso, today) < 0 || compareISO(iso, maxDate) > 0) return
    if (selectingCheckout && compareISO(iso, value.checkIn) > 0) {
      const nights = nightsBetween(value.checkIn, iso)
      onChange({ checkIn: value.checkIn, checkOut: nights > bookingConfig.maxNights ? addDays(value.checkIn, bookingConfig.maxNights) : iso })
    } else {
      onChange({ checkIn: iso, checkOut: '' })
    }
  }

  const shift = (delta: number) =>
    setView((v) => {
      const d = new Date(v.y, v.m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    if (e.key in moves) {
      e.preventDefault()
      const next = addDays(focusDate, moves[e.key])
      if (compareISO(next, today) < 0) return
      setFocusDate(next)
      const nd = parseISODate(next)!
      const firstVisible = new Date(view.y, view.m, 1)
      const lastVisible = new Date(view.y, view.m + months, 0)
      if (nd < firstVisible) shift(-1)
      if (nd > lastVisible) shift(1)
      requestAnimationFrame(() => gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${next}"]`)?.focus())
    } else if (e.key === 'Enter' || e.key === ' ') {
      const target = (e.target as HTMLElement).dataset.date
      if (target) {
        e.preventDefault()
        pick(target)
      }
    }
  }

  const rangeEnd = value.checkOut || (selectingCheckout && hover && compareISO(hover, value.checkIn) > 0 ? hover : '')

  const visibleMonths = Array.from({ length: months }, (_, i) => {
    const d = new Date(view.y, view.m + i, 1)
    return { y: d.getFullYear(), m: d.getMonth(), label: formatMonth(d) }
  })

  return (
    <div className="select-none">
      <div className="mb-3 flex items-center justify-between">
        <button type="button" onClick={() => shift(-1)} disabled={!canPrev} className="grid size-10 place-items-center rounded-full hover:bg-sand disabled:opacity-30" aria-label="Previous month">
          <ChevronLeft className="size-5" />
        </button>
        <p className="text-sm font-medium text-muted" aria-live="polite">
          {selectingCheckout ? 'Select check-out date' : 'Select check-in date'}
        </p>
        <button type="button" onClick={() => shift(1)} className="grid size-10 place-items-center rounded-full hover:bg-sand" aria-label="Next month">
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div ref={gridRef} className={cn('grid gap-6', months === 2 && 'md:grid-cols-2')} onKeyDown={onKeyDown} onMouseLeave={() => setHover(null)}>
        {visibleMonths.map(({ y, m, label }) => (
          <div key={label} role="grid" aria-label={label}>
            <p className="mb-2 text-center font-display text-base font-semibold">{label}</p>
            <div className="grid grid-cols-7 text-center text-[0.7rem] font-semibold tracking-wide text-subtle uppercase" role="row">
              {WEEKDAYS.map((d) => (
                <span key={d} role="columnheader" className="py-1.5">
                  {d}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7" role="rowgroup">
              {monthMatrix(y, m).map((iso, i) => {
                if (!iso) return <span key={`e${i}`} aria-hidden />
                const disabled = compareISO(iso, today) < 0 || compareISO(iso, maxDate) > 0
                const isStart = iso === value.checkIn
                const isEnd = iso === rangeEnd
                const inRange = !!value.checkIn && !!rangeEnd && compareISO(iso, value.checkIn) > 0 && compareISO(iso, rangeEnd) < 0
                const isToday = iso === today
                return (
                  <div key={iso} role="gridcell" className={cn('relative py-0.5', inRange && 'bg-accent/12', isStart && rangeEnd && 'rounded-l-full bg-accent/12', isEnd && 'rounded-r-full bg-accent/12')}>
                    <button
                      type="button"
                      data-date={iso}
                      tabIndex={iso === focusDate ? 0 : -1}
                      disabled={disabled}
                      onClick={() => pick(iso)}
                      onMouseEnter={() => setHover(iso)}
                      onFocus={() => setFocusDate(iso)}
                      aria-pressed={isStart || isEnd}
                      aria-label={`${formatDay(iso)}${isStart ? ', check-in' : ''}${isEnd ? ', check-out' : ''}`}
                      className={cn(
                        'mx-auto grid aspect-square w-full max-w-11 place-items-center rounded-full text-sm transition-colors',
                        disabled ? 'cursor-not-allowed text-subtle/50 line-through decoration-subtle/30' : 'hover:bg-ink/8',
                        (isStart || isEnd) && 'bg-ink font-semibold text-white hover:bg-ink',
                        isToday && !isStart && !isEnd && 'font-semibold text-accent-text',
                      )}
                    >
                      {Number(iso.slice(8))}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

interface DateRangeFieldProps {
  value: DateRange
  onChange: (r: DateRange) => void
  errors?: { checkIn?: string; checkOut?: string }
  variant?: 'split' | 'compact'
  className?: string
  /** Visual style of the trigger: inside a search bar or as a standalone form field. */
  appearance?: 'bar' | 'field'
  /** Which edge the desktop popover aligns to (use `right` in sidebars). */
  align?: 'left' | 'right'
}

/**
 * The DatePicker used across the site: a trigger showing check-in/check-out,
 * opening a popover (desktop) or a bottom sheet (mobile) with RangeCalendar.
 */
export function DatePicker({ value, onChange, errors, className, appearance = 'field', align = 'left' }: DateRangeFieldProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DateRange>(value)
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const wrapRef = useRef<HTMLDivElement>(null)
  const id = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(wrapRef, open && isDesktop, close)

  const nights = draft.checkIn && draft.checkOut ? nightsBetween(draft.checkIn, draft.checkOut) : 0

  const openPicker = () => {
    setDraft(value)
    setOpen(true)
  }

  const handleChange = (r: DateRange) => {
    setDraft(r)
    if (r.checkIn && r.checkOut) {
      onChange(r)
      if (isDesktop) setOpen(false)
    }
  }

  const summary = useMemo(() => {
    const n = value.checkIn && value.checkOut ? nightsBetween(value.checkIn, value.checkOut) : 0
    return n > 0 ? plural(n, 'night') : ''
  }, [value])

  const error = errors?.checkIn || errors?.checkOut

  const trigger = (
    <button
      type="button"
      onClick={() => (open ? setOpen(false) : openPicker())}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-describedby={error && appearance === 'field' ? `${id}-err` : undefined}
      aria-invalid={!!error || undefined}
      aria-label={appearance === 'bar' ? `Dates: ${value.checkIn ? formatDay(value.checkIn) : 'check-in not set'} to ${value.checkOut ? formatDay(value.checkOut) : 'check-out not set'}` : undefined}
      className={cn(
        'group grid w-full grid-cols-2 text-left',
        appearance === 'field' && cn('rounded-xl border bg-white transition-colors hover:border-ink/40', error ? 'border-danger' : 'border-line', open && 'border-ink ring-4 ring-ink/5'),
        appearance === 'bar' && cn('rounded-xl transition-colors', open ? 'bg-sand' : 'hover:bg-sand/70'),
      )}
    >
      {appearance === 'bar'
        ? (['checkIn', 'checkOut'] as const).map((k, i) => (
            <span key={k} className={cn('relative flex min-h-14 min-w-0 items-center px-3 py-2 md:px-4', i === 1 && 'before:absolute before:inset-y-3 before:left-0 before:w-px before:bg-line')}>
              <SearchSegment
                icon={i === 0 ? <CalendarDays className="size-4" /> : <CalendarCheck2 className="size-4" />}
                label={k === 'checkIn' ? 'Check-in' : 'Check-out'}
                value={value[k] ? formatDay(value[k]) : undefined}
                placeholder="Add date"
                invalid={!!errors?.[k]}
                meta={i === 1 && summary ? <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[0.62rem] tracking-normal text-accent-text normal-case">{summary}</span> : undefined}
              />
            </span>
          ))
        : (['checkIn', 'checkOut'] as const).map((k, i) => (
        <span key={k} className={cn('flex min-w-0 flex-col justify-center px-4 py-2.5', i === 1 && 'border-l border-line')}>
          <span className="flex items-center gap-1.5 text-[0.7rem] font-semibold tracking-[0.12em] text-muted uppercase">
            {i === 0 && <CalendarDays className="size-3.5" aria-hidden />}
            {k === 'checkIn' ? 'Check-in' : 'Check-out'}
          </span>
          <span className={cn('truncate text-[0.95rem] font-medium', !value[k] && 'text-muted')}>{value[k] ? formatDay(value[k]) : 'Add date'}</span>
        </span>
      ))}
    </button>
  )

  return (
    <div ref={wrapRef} className={cn('relative min-w-0', className)}>
      {trigger}
      {error && appearance === 'field' && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-[0.8rem] font-medium text-danger">
          {error}
        </p>
      )}
      {!error && summary && appearance === 'field' && <p className="mt-1.5 text-[0.8rem] text-muted">{summary}</p>}

      {open && isDesktop && (
        <div role="dialog" aria-label="Choose dates" className={cn('absolute top-[calc(100%+10px)] z-40 w-[min(680px,calc(100vw-3rem))] animate-pop-in rounded-2xl border border-line bg-white p-5 shadow-lift', align === 'right' ? 'right-0' : 'left-0')}>
          <RangeCalendar value={draft} onChange={handleChange} months={2} />
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
            <span className="text-muted">{nights > 0 ? plural(nights, 'night') : `Check-in ${bookingConfig.checkInTime} · Check-out ${bookingConfig.checkOutTime}`}</span>
            <Button variant="ghost" size="sm" onClick={() => handleChange({ checkIn: '', checkOut: '' })}>
              Clear
            </Button>
          </div>
        </div>
      )}

      {!isDesktop && (
        <Drawer
          side="bottom"
          open={open}
          onClose={close}
          title="When are you staying?"
          description={nights > 0 ? `${formatDay(draft.checkIn)} → ${formatDay(draft.checkOut)} · ${plural(nights, 'night')}` : `Check-in ${bookingConfig.checkInTime} · Check-out ${bookingConfig.checkOutTime}`}
          footer={
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setDraft({ checkIn: '', checkOut: '' })}>
                Clear
              </Button>
              <Button
                fullWidth
                variant="dark"
                disabled={!draft.checkIn || !draft.checkOut}
                onClick={() => {
                  onChange(draft)
                  setOpen(false)
                }}
              >
                {nights > 0 ? `Confirm ${plural(nights, 'night')}` : 'Select dates'}
              </Button>
            </div>
          }
        >
          <RangeCalendar value={draft} onChange={setDraft} months={1} />
        </Drawer>
      )}
    </div>
  )
}
