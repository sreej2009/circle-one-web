import { useSearchParams } from 'react-router-dom'
import { BedDouble } from 'lucide-react'
import { routes } from '@/config/site'
import { useAsync } from '@/hooks/useAsync'
import { todayISO } from '@/lib/dates'
import { cn } from '@/lib/format'
import { bookingService } from '@/services/bookingService'
import type { Booking } from '@/types'
import { BookingCard } from '@/components/cards/BookingCard'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/Feedback'

type TabId = 'upcoming' | 'past' | 'cancelled'

const tabs: { id: TabId; label: string; empty: string; test: (b: Booking, today: string) => boolean; sort: (a: Booking, b: Booking) => number }[] = [
  {
    id: 'upcoming',
    label: 'Upcoming',
    empty: 'No upcoming stays',
    test: (b, t) => b.status !== 'cancelled' && b.status !== 'completed' && b.checkOut >= t,
    sort: (a, b) => a.checkIn.localeCompare(b.checkIn), // soonest first
  },
  {
    id: 'past',
    label: 'Past',
    empty: 'No past stays yet',
    test: (b, t) => b.status === 'completed' || (b.status !== 'cancelled' && b.checkOut < t),
    sort: (a, b) => b.checkIn.localeCompare(a.checkIn), // most recent first
  },
  {
    id: 'cancelled',
    label: 'Cancelled',
    empty: 'No cancelled bookings',
    test: (b) => b.status === 'cancelled',
    sort: (a, b) => b.checkIn.localeCompare(a.checkIn),
  },
]

export default function AccountBookingsPage() {
  // Tab lives in the URL so "Back" from a booking returns to the same tab.
  const [params, setParams] = useSearchParams()
  const tab = tabs.find((t) => t.id === params.get('tab')) ?? tabs[0]
  const { data, loading, error, reload } = useAsync(() => bookingService.listMyBookings(), [])
  const today = todayISO()
  const list = (data?.filter((b) => tab.test(b, today)) ?? []).sort(tab.sort)

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">My Bookings</h1>
          <p className="mt-2 text-muted">Manage your stays and reservations.</p>
        </div>
        <ButtonLink to={routes.bookingSearch} size="sm" className="self-start sm:self-auto">
          New booking
        </ButtonLink>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-1 rounded-full bg-white p-1 ring-1 ring-line sm:inline-grid sm:w-auto" role="tablist" aria-label="Filter bookings">
        {tabs.map((t) => {
          const count = data?.filter((b) => t.test(b, today)).length ?? 0
          const selected = tab.id === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="bookings-panel"
              onClick={() => setParams(t.id === 'upcoming' ? {} : { tab: t.id }, { replace: true, preventScrollReset: true })}
              className={cn('flex min-h-10 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors sm:px-5', selected ? 'bg-ink text-white' : 'text-muted hover:text-ink')}
            >
              {t.label}
              {!loading && <span className={cn('rounded-full px-1.5 text-xs tabular-nums', selected ? 'bg-white/20' : 'bg-sand')}>{count}</span>}
            </button>
          )
        })}
      </div>

      <div id="bookings-panel" role="tabpanel" aria-label={`${tab.label} bookings`} className="mt-6">
        {loading ? (
          <LoadingState variant="inline" label="Loading bookings" />
        ) : error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : list.length ? (
          <div className="space-y-3">
            {list.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<BedDouble className="size-5" aria-hidden />}
            title={tab.empty}
            description={tab.id === 'upcoming' ? 'Dorm beds and private rooms in Coimbatore, with events most evenings.' : undefined}
            action={tab.id === 'upcoming' ? <ButtonLink to={routes.bookingSearch}>Book a stay</ButtonLink> : undefined}
          />
        )}
      </div>
    </div>
  )
}
