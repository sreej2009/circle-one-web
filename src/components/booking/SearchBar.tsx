import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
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

/**
 * The booking search widget (Location · Dates · Guests · Search).
 * By default it navigates to /booking/search with the query in the URL,
 * so searches are shareable and survive refresh.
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
  variant?: 'floating' | 'inline'
  /** `row` = horizontal bar on md+, `stack` = vertical (sidebars, drawers). */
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

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Search stays"
      className={cn(
        'grid gap-2.5',
        layout === 'row' && !hideLocation && 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)_minmax(0,0.95fr)_auto] md:items-start',
        layout === 'row' && hideLocation && 'md:grid-cols-[minmax(0,1.7fr)_minmax(0,0.95fr)_auto] md:items-start',
        variant === 'floating' && 'rounded-2xl bg-white p-3 shadow-lift sm:p-3.5',
        className,
      )}
    >
      {!hideLocation && <LocationPicker value={search.location} onChange={(location) => update({ location })} error={errors.location} />}
      <DatePicker value={{ checkIn: search.checkIn, checkOut: search.checkOut }} onChange={(r) => update(r)} errors={{ checkIn: errors.checkIn, checkOut: errors.checkOut }} align={layout === 'stack' ? 'right' : 'left'} />
      <GuestSelector value={search.guests} onChange={(guests) => update({ guests })} error={errors.guests} />
      <Button type="submit" size="lg" className={cn('h-[58px]', layout === 'row' && 'md:px-7')} iconLeft={<Search className="size-[18px]" aria-hidden />}>
        {submitLabel}
      </Button>
    </form>
  )
}
