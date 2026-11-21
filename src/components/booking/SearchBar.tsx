import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Search } from 'lucide-react'
import { routes, site } from '@/config/site'
import { searchToParams } from '@/lib/search'
import { validateSearch, hasErrors, type Errors } from '@/lib/validation'
import { isDestinationActive } from '@/services/propertyService'
import { cn } from '@/lib/format'
import type { StaySearch } from '@/types'
import { Button } from '@/components/ui/Button'
import { DatePicker } from '@/components/ui/DatePicker'
import { GuestSelector } from '@/components/ui/GuestSelector'
import { LocationPicker } from './LocationPicker'

/** One readable message for the whole bar instead of a message under each segment. */
function summarizeErrors(e: Errors<StaySearch>): string {
  if (e.location) return e.location
  if (e.checkIn && e.checkOut && e.checkIn.startsWith('Add') && e.checkOut.startsWith('Add')) return 'Add your check-in and check-out dates'
  return [e.checkIn, e.checkOut, e.guests].filter(Boolean).join(' · ')
}

/**
 * The booking search widget (Location · Dates · Guests · Search).
 * By default it navigates to /booking/search with the query in the URL,
 * so searches are shareable and survive refresh.
 *
 * `row` layout is a single segmented panel (a grouped list on phones, one bar on
 * desktop). `stack` layout uses standalone fields for sidebars and drawers.
 */
export function SearchBar({
  initial,
  onSearch,
  variant = 'floating',
  layout = 'row',
  hideLocation = false,
  className,
  submitLabel = 'Search',
}: {
  initial?: Partial<StaySearch>
  onSearch?: (s: StaySearch) => void
  /** `floating` = elevated (over imagery); `inline` = bordered, on page backgrounds. */
  variant?: 'floating' | 'inline'
  /** `row` = segmented bar, `stack` = vertical fields (sidebars, drawers). */
  layout?: 'row' | 'stack'
  /** Hide the destination picker on property pages where it's implied. */
  hideLocation?: boolean
  className?: string
  submitLabel?: string
}) {
  const navigate = useNavigate()
  const [search, setSearch] = useState<StaySearch>({ location: site.primaryPropertySlug, checkIn: '', checkOut: '', guests: 1, ...initial })
  const [errors, setErrors] = useState<Errors<StaySearch>>({})
  const [touched, setTouched] = useState(false)

  const update = (patch: Partial<StaySearch>) => {
    const next = { ...search, ...patch }
    setSearch(next)
    if (touched) setErrors(validateSearch(next, isDestinationActive))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    const errs = validateSearch(search, isDestinationActive)
    setErrors(errs)
    if (hasErrors(errs)) return
    if (onSearch) onSearch(search)
    else navigate(`${routes.bookingSearch}?${searchToParams(search)}`)
  }

  const dates = { checkIn: search.checkIn, checkOut: search.checkOut }
  const dateErrors = { checkIn: errors.checkIn, checkOut: errors.checkOut }

  if (layout === 'stack') {
    return (
      <form onSubmit={submit} noValidate aria-label="Search stays" className={cn('grid gap-2.5', variant === 'floating' && 'rounded-2xl bg-white p-3 shadow-lift sm:p-3.5', className)}>
        {!hideLocation && <LocationPicker value={search.location} onChange={(location) => update({ location })} error={errors.location} />}
        <DatePicker value={dates} onChange={(r) => update(r)} errors={dateErrors} align="right" />
        <GuestSelector value={search.guests} onChange={(guests) => update({ guests })} error={errors.guests} />
        <Button type="submit" size="lg" className="h-[58px]" iconLeft={<Search className="size-[18px]" aria-hidden />}>
          {submitLabel}
        </Button>
      </form>
    )
  }

  const message = hasErrors(errors) ? summarizeErrors(errors) : ''

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Search stays"
      className={cn('rounded-3xl bg-white p-2', variant === 'floating' ? 'shadow-lift' : 'border border-line', className)}
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        {/* Segments: grouped list on phones, one row with inset dividers on desktop. */}
        <div
          className={cn(
            'grid min-w-0 flex-1 divide-y divide-line rounded-2xl border border-line p-1',
            'md:divide-y-0 md:border-0 md:p-0',
            'md:[&>*+*]:before:absolute md:[&>*+*]:before:inset-y-3 md:[&>*+*]:before:left-0 md:[&>*+*]:before:w-px md:[&>*+*]:before:bg-line',
            hideLocation ? 'md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)_minmax(0,1fr)]',
          )}
        >
          {!hideLocation && <LocationPicker appearance="bar" value={search.location} onChange={(location) => update({ location })} error={errors.location} />}
          <DatePicker appearance="bar" value={dates} onChange={(r) => update(r)} errors={dateErrors} />
          <GuestSelector appearance="bar" value={search.guests} onChange={(guests) => update({ guests })} error={errors.guests} />
        </div>
        <Button type="submit" size="lg" className="h-14 rounded-2xl! md:min-w-36 md:px-7" iconLeft={<Search className="size-[18px]" aria-hidden />}>
          {submitLabel}
        </Button>
      </div>
      {message && (
        <p role="alert" className="flex items-center gap-1.5 px-3 pt-2.5 pb-1 text-sm font-medium text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden /> {message}
        </p>
      )}
    </form>
  )
}
