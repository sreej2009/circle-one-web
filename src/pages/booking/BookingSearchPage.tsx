import { useEffect, useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowRight, CalendarDays, CalendarSearch, Check, Users } from 'lucide-react'
import { routes } from '@/config/site'
import { useBooking } from '@/context/BookingContext'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { formatRange, nightsBetween } from '@/lib/dates'
import { cn, formatPrice, plural } from '@/lib/format'
import { estimateQuote, perUnitLabel, unitLabel } from '@/lib/pricing'
import { hasErrors, validateSearch } from '@/lib/validation'
import { isDestinationActive, propertyService } from '@/services/propertyService'
import type { RoomAvailability, StaySearch } from '@/types'
import { SearchBar } from '@/components/booking/SearchBar'
import { paramsToSearch, searchToParams } from '@/lib/search'
import { roomFacts } from '@/lib/rooms'
import { AmenityItem } from '@/components/ui/AmenityItem'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/Feedback'
import { Img } from '@/components/ui/Img'
import { Stagger, StaggerItem } from '@/components/ui/Motion'
import { getAmenities } from '@/data/amenities'

function ResultCard({ a, search, onSelect }: { a: RoomAvailability; search: StaySearch; onSelect: () => void }) {
  const { room } = a
  const nights = nightsBetween(search.checkIn, search.checkOut)
  const quote = estimateQuote(room, nights, a.suggestedUnits, a.nightlyRate)
  const lowStock = a.bookable && a.availableUnits <= 3
  return (
    <article className={cn('grid overflow-hidden rounded-2xl border bg-white transition-colors sm:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr]', a.bookable ? 'border-line hover:border-ink/25' : 'border-line opacity-75')}>
      <div className="relative aspect-[16/10] sm:aspect-auto sm:h-full">
        <Img image={room.images[0]} width={640} sizes="(min-width: 640px) 300px, 100vw" className={cn(!a.bookable && 'grayscale')} />
        {room.badge && (
          <Badge tone={room.gender === 'female' ? 'dark' : 'accent'} className="absolute top-3 left-3">
            {room.badge}
          </Badge>
        )}
      </div>
      <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-stretch">
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-semibold">
            <Link to={routes.room(room.id, room.propertySlug)} className="hover:underline">
              {room.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-muted">{roomFacts(room).join(' · ')}</p>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/80">{room.tagline}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {getAmenities(room.amenities.slice(0, 4)).map((am) => (
              <AmenityItem key={am.id} amenity={am} variant="chip" />
            ))}
          </div>
          {a.note && (
            <p className={cn('mt-4 inline-flex items-center gap-1.5 text-sm font-medium', a.bookable ? 'text-muted' : 'text-danger')}>
              <AlertCircle className="size-4" aria-hidden /> {a.note}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-col justify-between gap-4 border-t border-line pt-4 lg:w-56 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <div>
            <p className="font-display text-2xl font-semibold">
              {formatPrice(a.nightlyRate)}
              <span className="ml-1 font-sans text-xs font-normal text-muted">{perUnitLabel(room.bookingUnit)}</span>
            </p>
            {a.bookable && (
              <p className="mt-1 text-sm text-muted">
                {formatPrice(quote.total)} total · {unitLabel(room.bookingUnit, a.suggestedUnits)} · {plural(nights, 'night')}
              </p>
            )}
            {lowStock && <p className="mt-2 text-sm font-semibold text-accent-text">Only {unitLabel(room.bookingUnit, a.availableUnits)} left</p>}
          </div>
          <Button onClick={onSelect} disabled={!a.bookable} fullWidth iconRight={<ArrowRight className="size-4" aria-hidden />}>
            {a.bookable ? `Select ${room.bookingUnit === 'bed' ? plural(a.suggestedUnits, 'bed') : 'room'}` : 'Unavailable'}
          </Button>
        </div>
      </div>
    </article>
  )
}

export default function BookingSearchPage() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { draft, setSearch, selectRoom } = useBooking()

  // URL is the source of truth; fall back to the last search in this session.
  const hasQuery = params.has('checkIn')
  const search = useMemo(() => (hasQuery ? paramsToSearch(params) : draft.search), [hasQuery, params, draft.search])
  const errors = validateSearch(search, isDestinationActive)
  const valid = !hasErrors(errors)

  useSeo({ title: 'Book your stay', description: 'Check live availability and book dorm beds or private rooms at Circle One.', noIndex: hasQuery })

  useEffect(() => {
    if (valid) setSearch(search)
  }, [valid, search, setSearch])

  const { data, loading, error, reload } = useAsync(() => (valid ? propertyService.getAvailability(search) : Promise.resolve(null)), [valid, searchToParams(search)])

  const onSearch = (s: StaySearch) => setParams(searchToParams(s))

  const choose = (a: RoomAvailability) => {
    selectRoom(a.room.id, a.suggestedUnits, search)
    navigate(routes.bookingDetails)
  }

  const sorted = data ? [...data].sort((x, y) => Number(y.bookable) - Number(x.bookable)) : []

  return (
    <div className="container-page py-8 sm:py-12">
      <h1 className="text-3xl font-semibold sm:text-4xl">{valid ? 'Choose your stay' : 'Where and when?'}</h1>
      <p className="mt-2 text-muted">
        {valid ? (
          <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden /> {formatRange(search.checkIn, search.checkOut)} · {plural(nightsBetween(search.checkIn, search.checkOut), 'night')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4" aria-hidden /> {plural(search.guests, 'guest')}
            </span>
          </span>
        ) : (
          'Pick your dates and how many of you are coming. We’ll show what’s available.'
        )}
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-white p-3 sm:p-4">
        <SearchBar key={searchToParams(search)} variant="inline" initial={search} onSearch={onSearch} submitLabel={valid ? 'Update' : 'Search'} />
      </div>

      <div className="mt-10" aria-live="polite" aria-busy={loading}>
        {!valid ? (
          <EmptyState
            icon={<CalendarSearch className="size-5" aria-hidden />}
            title="Add your dates to see availability"
            description="Dorm beds are booked one bed per guest. Private rooms sleep up to 2."
          />
        ) : loading ? (
          <LoadingState variant="inline" label="Checking live availability" />
        ) : error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : sorted.length === 0 ? (
          <EmptyState title="Nothing available for these dates" description="Try different dates, or contact us for group bookings." />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted">
              <Check className="mr-1 inline size-4 text-success" aria-hidden />
              {sorted.filter((a) => a.bookable).length} of {sorted.length} room types available. Prices include all fees except taxes.
            </p>
            <Stagger className="space-y-4">
              {sorted.map((a) => (
                <StaggerItem key={a.room.id}>
                  <ResultCard a={a} search={search} onSelect={() => choose(a)} />
                </StaggerItem>
              ))}
            </Stagger>
            <p className="mt-6 text-sm text-muted">
              Travelling as a group of mixed room types? Book each room separately, or{' '}
              <Link to={routes.contact} className="font-medium text-ink underline underline-offset-4">
                ask us about group bookings
              </Link>
              .
            </p>
          </>
        )}
      </div>
    </div>
  )
}
