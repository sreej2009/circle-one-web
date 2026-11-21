import { Link } from 'react-router-dom'
import { CalendarDays, Moon, Pencil, Users } from 'lucide-react'
import { brand } from '@/config/brand'
import { routes } from '@/config/site'
import { formatDay } from '@/lib/dates'
import { plural } from '@/lib/format'
import { unitLabel } from '@/lib/pricing'
import type { PriceQuote, Room, StaySearch } from '@/types'
import { Img } from '@/components/ui/Img'
import { Skeleton } from '@/components/ui/Feedback'
import { PriceBreakdown } from './PriceBreakdown'
import { searchToParams } from '@/lib/search'

/**
 * Sticky summary for the booking flow: what's booked, when, for how many,
 * and what it costs — answering "where am I / what am I paying" at a glance.
 */
export function BookingSummary({ room, search, units, quote, editable = true }: { room: Room; search: StaySearch; units: number; quote?: PriceQuote; editable?: boolean }) {
  return (
    <aside aria-label="Booking summary" className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="flex gap-4 p-4 sm:p-5">
        <div className="aspect-square w-20 shrink-0 overflow-hidden rounded-xl sm:w-24">
          <Img image={room.images[0]} aspect={1} width={200} sizes="96px" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">{brand.propertyName}</p>
          <h3 className="mt-1 text-lg leading-snug font-semibold">{room.name}</h3>
          <p className="mt-1 text-sm text-muted">{unitLabel(room.bookingUnit, units)}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-px border-y border-line bg-line text-sm">
        <div className="bg-white p-4">
          <dt className="flex items-center gap-1.5 text-xs text-muted">
            <CalendarDays className="size-3.5" aria-hidden /> Check-in
          </dt>
          <dd className="mt-0.5 font-medium">{formatDay(search.checkIn)}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="flex items-center gap-1.5 text-xs text-muted">
            <CalendarDays className="size-3.5" aria-hidden /> Check-out
          </dt>
          <dd className="mt-0.5 font-medium">{formatDay(search.checkOut)}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="flex items-center gap-1.5 text-xs text-muted">
            <Users className="size-3.5" aria-hidden /> Guests
          </dt>
          <dd className="mt-0.5 font-medium">{plural(search.guests, 'guest')}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="flex items-center gap-1.5 text-xs text-muted">
            <Moon className="size-3.5" aria-hidden /> Stay
          </dt>
          <dd className="mt-0.5 font-medium">{quote ? plural(quote.nights, 'night') : '—'}</dd>
        </div>
      </dl>
      <div className="p-4 sm:p-5">
        {quote ? (
          <PriceBreakdown quote={quote} />
        ) : (
          <div className="space-y-2.5">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-6 w-1/2" />
          </div>
        )}
        {editable && (
          <Link to={`${routes.bookingSearch}?${searchToParams(search)}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium underline decoration-ink/25 underline-offset-4 hover:decoration-accent">
            <Pencil className="size-3.5" aria-hidden /> Change dates or room
          </Link>
        )}
      </div>
    </aside>
  )
}
