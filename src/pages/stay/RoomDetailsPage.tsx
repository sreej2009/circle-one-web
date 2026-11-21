import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, BedDouble, Check, Fan, ShieldCheck, Snowflake, Users } from 'lucide-react'
import { bookingConfig } from '@/config/booking'
import { routes } from '@/config/site'
import { getAmenities } from '@/data/amenities'
import { useBooking } from '@/context/BookingContext'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { isValidISODate, nightsBetween } from '@/lib/dates'
import { formatPrice, plural } from '@/lib/format'
import { estimateQuote, perUnitLabel } from '@/lib/pricing'
import { propertyService } from '@/services/propertyService'
import type { Room, RoomAvailability } from '@/types'
import { MobileBookingBar } from '@/components/booking/MobileBookingBar'
import { PriceBreakdown } from '@/components/booking/PriceBreakdown'
import { RoomCard } from '@/components/cards/RoomCard'
import { roomFacts } from '@/lib/rooms'
import { ImageGallery } from '@/components/media/ImageGallery'
import { AmenityItem } from '@/components/ui/AmenityItem'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DatePicker, type DateRange } from '@/components/ui/DatePicker'
import { LoadingState, Spinner } from '@/components/ui/Feedback'
import { Stepper } from '@/components/ui/GuestSelector'
import { Breadcrumb } from '@/components/ui/Typography'
import NotFoundPage from '../NotFoundPage'

function RoomBookingPanel({ room }: { room: Room }) {
  const navigate = useNavigate()
  const { draft, selectRoom } = useBooking()
  const [dates, setDates] = useState<DateRange>({ checkIn: draft.search.checkIn, checkOut: draft.search.checkOut })
  const isDorm = room.bookingUnit === 'bed'
  const [requestedUnits, setUnits] = useState(isDorm ? Math.min(Math.max(1, draft.search.guests), room.maxUnitsPerBooking) : 1)
  const [privateGuests, setPrivateGuests] = useState(Math.min(Math.max(1, draft.search.guests), room.guestsPerUnit))
  const [error, setError] = useState('')

  const hasDates = isValidISODate(dates.checkIn) && isValidISODate(dates.checkOut) && nightsBetween(dates.checkIn, dates.checkOut) > 0
  const nights = hasDates ? nightsBetween(dates.checkIn, dates.checkOut) : 0

  const availabilityState = useAsync<RoomAvailability | null>(
    () =>
      hasDates
        ? propertyService.getAvailability({ location: room.propertySlug, checkIn: dates.checkIn, checkOut: dates.checkOut, guests: 1 }).then((list) => list.find((a) => a.room.id === room.id) ?? null)
        : Promise.resolve(null),
    [hasDates, dates.checkIn, dates.checkOut, room.id, room.propertySlug],
  )
  const checking = hasDates && availabilityState.loading
  const availability = hasDates && !checking ? (availabilityState.data ?? null) : null

  const maxUnits = Math.max(1, Math.min(room.maxUnitsPerBooking, availability?.availableUnits ?? room.maxUnitsPerBooking))
  // Clamp at render time so the stepper never exceeds what's available.
  const units = Math.min(requestedUnits, maxUnits)
  const guests = isDorm ? units : privateGuests

  const soldOut = availability?.availableUnits === 0
  const quote = hasDates ? estimateQuote(room, nights, units, availability?.nightlyRate) : null

  const reserve = () => {
    if (!hasDates) {
      setError('Select your check-in and check-out dates')
      return
    }
    const search = { location: room.propertySlug, checkIn: dates.checkIn, checkOut: dates.checkOut, guests }
    selectRoom(room.id, units, search)
    navigate(routes.bookingDetails)
  }

  return (
    <div id="reserve" className="scroll-mt-[calc(var(--nav-h)+1rem)] rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
      <p className="font-display text-3xl font-semibold">
        {formatPrice(availability?.nightlyRate ?? room.price.amount)}
        <span className="ml-1 font-sans text-sm font-normal text-muted">{perUnitLabel(room.bookingUnit)}</span>
      </p>

      <div className="mt-5 space-y-4">
        <DatePicker
          value={dates}
          onChange={(r) => {
            setDates(r)
            setError('')
          }}
          errors={{ checkIn: error }}
          align="right"
        />

        <div className="flex items-center justify-between gap-4 rounded-xl border border-line px-4 py-3">
          <div>
            <p className="font-medium">{isDorm ? 'Beds' : 'Guests'}</p>
            <p className="text-xs text-muted">{isDorm ? 'One guest per bed' : `1 room · sleeps up to ${room.guestsPerUnit}`}</p>
          </div>
          {isDorm ? (
            <Stepper value={units} onChange={setUnits} min={1} max={maxUnits} label="Beds" unit="beds" />
          ) : (
            <Stepper value={privateGuests} onChange={setPrivateGuests} min={1} max={room.guestsPerUnit} label="Guests" unit="guests" />
          )}
        </div>

        <div aria-live="polite" className="min-h-6 text-sm">
          {checking ? (
            <span className="inline-flex items-center gap-2 text-muted">
              <Spinner className="[&_svg]:size-4" /> Checking availability…
            </span>
          ) : availability ? (
            soldOut ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-danger">
                <AlertCircle className="size-4" aria-hidden /> Sold out for these dates. Try other dates.
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-medium text-success">
                <Check className="size-4" aria-hidden />
                {isDorm ? `${plural(availability.availableUnits, 'bed')} available` : `${plural(availability.availableUnits, 'room')} available`} for your dates
              </span>
            )
          ) : (
            <span className="text-muted">Add dates to see live availability.</span>
          )}
        </div>

        {quote && !soldOut && <PriceBreakdown quote={quote} compact />}

        <Button fullWidth size="lg" onClick={reserve} disabled={soldOut || checking}>
          {hasDates ? 'Reserve' : 'Check availability'}
        </Button>
        <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
          <ShieldCheck className="mt-px size-4 shrink-0 text-success" aria-hidden /> {bookingConfig.cancellation.summary} You won’t be charged until the payment step.
        </p>
      </div>
    </div>
  )
}

export default function RoomDetailsPage() {
  const { propertySlug = '', roomId = '' } = useParams()
  const { data, loading } = useAsync(async () => {
    const [room, rooms, property] = await Promise.all([propertyService.getRoom(propertySlug, roomId), propertyService.listRooms(propertySlug), propertyService.getProperty(propertySlug)])
    return { room, rooms, property }
  }, [propertySlug, roomId])

  useSeo({
    title: data?.room ? `${data.room.name} · ${data.property?.name ?? ''}` : 'Room',
    description: data?.room ? `${data.room.tagline} From ${formatPrice(data.room.price.amount)} ${perUnitLabel(data.room.bookingUnit)}.` : undefined,
    image: data?.room ? `${data.room.images[0].src}?w=1200&h=630&fit=crop&q=75` : undefined,
  })

  if (loading) return <LoadingState label="Loading room" className="pt-[var(--nav-h)]" />
  if (!data?.room || !data.property) return <NotFoundPage title="Room not found" message="This room doesn’t exist or is no longer available." />

  const { room, rooms, property } = data
  const others = rooms.filter((r) => r.id !== room.id).slice(0, 3)

  const facts = [
    { icon: room.type === 'dorm' ? Users : BedDouble, label: room.type === 'dorm' ? 'Occupancy' : 'Sleeps', value: room.type === 'dorm' ? `${room.capacity} beds` : `${room.capacity} guests` },
    { icon: BedDouble, label: 'Room type', value: room.type === 'dorm' ? (room.gender === 'female' ? 'Female dorm' : 'Mixed dorm') : 'Private room' },
    { icon: room.ac ? Snowflake : Fan, label: 'Climate', value: room.ac ? 'Air-conditioned' : 'Fan-cooled' },
    { icon: Users, label: 'Booked per', value: room.bookingUnit === 'bed' ? 'Bed' : 'Room' },
  ]

  return (
    <div className="pb-24 md:pb-0">
      <div className="container-page pt-[calc(var(--nav-h)+1.25rem)]">
        <Breadcrumb items={[{ label: 'Home', to: routes.home }, { label: property.city, to: routes.property(property.slug) }, { label: 'Rooms', to: routes.rooms(property.slug) }, { label: room.name }]} />
        <div className="mt-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {roomFacts(room).map((f) => (
              <Badge key={f} tone="outline">
                {f}
              </Badge>
            ))}
            {room.badge && <Badge tone={room.gender === 'female' ? 'dark' : 'accent'}>{room.badge}</Badge>}
          </div>
          <h1 className="mt-3 text-4xl leading-[1.02] font-semibold sm:text-5xl">{room.name}</h1>
          <p className="mt-2 text-lg text-muted">{room.tagline}</p>
        </div>
        <ImageGallery images={room.images} title={room.name} priority />
      </div>

      <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
        <div className="min-w-0 space-y-14">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl bg-sand p-4">
                <dt className="flex items-center gap-1.5 text-xs text-muted">
                  <Icon className="size-3.5" aria-hidden /> {label}
                </dt>
                <dd className="mt-1 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="desc-heading">
            <h2 id="desc-heading" className="text-2xl font-semibold sm:text-3xl">
              About this room
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">{room.description}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {room.highlights.map((h) => (
                <li key={h} className="inline-flex items-center gap-1.5 rounded-full bg-accent/12 px-3 py-1.5 text-sm font-medium">
                  <Check className="size-3.5 text-accent-text" aria-hidden /> {h}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="amen-heading">
            <h2 id="amen-heading" className="text-2xl font-semibold sm:text-3xl">
              In the room
            </h2>
            <ul className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {getAmenities(room.amenities).map((a) => (
                <li key={a.id}>
                  <AmenityItem amenity={a} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="rules-heading">
            <h2 id="rules-heading" className="text-2xl font-semibold sm:text-3xl">
              House rules
            </h2>
            <ul className="mt-5 space-y-2.5">
              {property.houseRules.slice(0, 5).map((r) => (
                <li key={r} className="flex gap-3 text-[0.95rem] leading-relaxed text-muted">
                  <Check className="mt-1 size-4 shrink-0 text-ink" aria-hidden /> {r}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="cancel-heading" className="rounded-2xl border border-line p-5 sm:p-6">
            <h2 id="cancel-heading" className="text-xl font-semibold">
              Cancellation policy
            </h2>
            <ul className="mt-4 divide-y divide-line text-[0.95rem]">
              {bookingConfig.cancellation.tiers.map((t) => (
                <li key={t.window} className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:gap-4">
                  <span className="text-muted">{t.window}</span>
                  <span className="font-semibold">{t.refund}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">{bookingConfig.cancellation.refundTimeline}</p>
          </section>
        </div>

        <aside aria-label="Reserve this room">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]">
            <RoomBookingPanel room={room} />
          </div>
        </aside>
      </div>

      {others.length > 0 && (
        <section className="border-t border-line bg-sand/50 py-16 sm:py-20" aria-labelledby="other-rooms">
          <div className="container-page">
            <h2 id="other-rooms" className="text-3xl font-semibold sm:text-4xl">
              Other ways to stay
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((r) => (
                <RoomCard key={r.id} room={r} />
              ))}
            </div>
          </div>
        </section>
      )}

      <MobileBookingBar
        price={room.price.amount}
        priceSuffix={room.bookingUnit === 'bed' ? '/ bed' : '/ room'}
        caption={bookingConfig.cancellation.summary}
        action={
          <Button onClick={() => document.getElementById('reserve')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>Book your stay</Button>
        }
      />
    </div>
  )
}
