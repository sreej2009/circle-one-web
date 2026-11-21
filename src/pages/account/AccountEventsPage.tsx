import { Link } from 'react-router-dom'
import { CalendarHeart, Clock, MapPin } from 'lucide-react'
import { routes } from '@/config/site'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { formatEventDate, formatTime } from '@/lib/dates'
import { plural } from '@/lib/format'
import { eventService } from '@/services/eventService'
import type { CircleEvent, EventRegistration } from '@/types'
import { StatusBadge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/Feedback'
import { Img } from '@/components/ui/Img'
import { DateBlock } from '@/components/cards/EventCard'

function RegistrationRow({ reg, event, onCancel }: { reg: EventRegistration; event: CircleEvent; onCancel?: () => void }) {
  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:p-5">
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl sm:aspect-square sm:w-24">
        <Img image={event.image} aspect={1} width={240} sizes="(min-width: 640px) 96px, 100vw" />
        <DateBlock iso={event.startsAt} className="absolute top-2 left-2 scale-90 sm:hidden" />
      </div>
      <div className="min-w-0 flex-1">
        <StatusBadge status={reg.status} />
        <h3 className="mt-2 text-lg font-semibold">
          <Link to={routes.event(event.id)} className="hover:underline">
            {event.title}
          </Link>
        </h3>
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden /> {formatEventDate(event.startsAt)} · {formatTime(event.startsAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5" aria-hidden /> {event.venue.name}
          </span>
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <span className="text-sm font-medium">{plural(reg.seats, 'spot')}</span>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-sm font-medium text-muted underline underline-offset-4 hover:text-danger">
            Cancel
          </button>
        )}
      </div>
    </li>
  )
}

export default function AccountEventsPage() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(async () => {
    const regs = await eventService.listMyRegistrations()
    const events = await Promise.all(regs.map((r) => eventService.getEvent(r.eventId)))
    return regs.map((reg, i) => ({ reg, event: events[i] })).filter((x): x is { reg: EventRegistration; event: CircleEvent } => !!x.event)
  }, [])

  const now = new Date().toISOString()
  const upcoming = data?.filter((x) => x.event.endsAt >= now && x.reg.status === 'registered') ?? []
  const history = data?.filter((x) => !(x.event.endsAt >= now && x.reg.status === 'registered')) ?? []

  const cancel = async (id: string) => {
    await eventService.cancelRegistration(id)
    toast({ tone: 'info', title: 'Registration cancelled' })
    reload()
  }

  return (
    <div>
      <h1 className="text-3xl font-semibold sm:text-4xl">My events</h1>
      <p className="mt-2 text-muted">Events you’ve signed up for at Circle One.</p>

      {loading ? (
        <LoadingState variant="inline" label="Loading registrations" />
      ) : error ? (
        <div className="mt-6">
          <ErrorState message={error.message} onRetry={reload} />
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          <section aria-labelledby="up-heading">
            <h2 id="up-heading" className="mb-4 text-xl font-semibold">
              Upcoming
            </h2>
            {upcoming.length ? (
              <ul className="space-y-3">
                {upcoming.map(({ reg, event }) => (
                  <RegistrationRow key={reg.id} reg={reg} event={event} onCancel={() => cancel(reg.id)} />
                ))}
              </ul>
            ) : (
              <EmptyState icon={<CalendarHeart className="size-5" aria-hidden />} title="No upcoming registrations" description="Open mics, city walks, game nights. There’s usually something on this week." action={<ButtonLink to={routes.events}>Browse events</ButtonLink>} />
            )}
          </section>
          {history.length > 0 && (
            <section aria-labelledby="past-heading">
              <h2 id="past-heading" className="mb-4 text-xl font-semibold">
                Past & cancelled
              </h2>
              <ul className="space-y-3">
                {history.map(({ reg, event }) => (
                  <RegistrationRow key={reg.id} reg={reg} event={event} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
