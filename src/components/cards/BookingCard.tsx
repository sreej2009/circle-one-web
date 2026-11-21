import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { routes } from '@/config/site'
import { formatDay } from '@/lib/dates'
import { formatPrice, plural } from '@/lib/format'
import type { Booking } from '@/types'
import { StatusBadge } from '@/components/ui/Badge'
import { Img } from '@/components/ui/Img'

/** Booking summary card used on My Bookings and the account overview. */
export function BookingCard({ booking }: { booking: Booking }) {
  const facts = [
    { label: 'Check-in', value: formatDay(booking.checkIn) },
    { label: 'Check-out', value: formatDay(booking.checkOut) },
    { label: 'Guests', value: plural(booking.guests, 'guest') },
    { label: 'Amount', value: formatPrice(booking.quote.total) },
  ]
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-ink/25">
      <div className="flex gap-4 p-4 sm:p-5">
        <div className="size-20 shrink-0 overflow-hidden rounded-xl sm:size-24">
          <Img image={booking.roomImage} aspect={1} width={240} sizes="96px" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <StatusBadge status={booking.status} />
            <span className="font-mono text-xs text-muted">#{booking.reference}</span>
          </div>
          <h3 className="mt-2 text-lg leading-snug font-semibold">
            <Link to={routes.accountBooking(booking.id)} className="after:absolute after:inset-0 focus-visible:outline-none">
              {booking.roomName}
            </Link>
          </h3>
          <p className="text-sm text-muted">{booking.propertyName}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label} className="bg-white px-4 py-3 sm:px-5">
            <dt className="text-xs text-muted">{f.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold">{f.value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center justify-end border-t border-line px-4 py-3 sm:px-5">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold transition-colors group-hover:text-accent-text" aria-hidden>
          View booking <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  )
}
