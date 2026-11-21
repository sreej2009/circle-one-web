import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { m } from 'framer-motion'
import { CalendarCheck2, CalendarDays, CalendarPlus, Check, Clock, Globe2, MapPin, Ticket, UsersRound } from 'lucide-react'
import { brand } from '@/config/brand'
import { routes } from '@/config/site'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { downloadIcs } from '@/lib/calendar'
import { formatTime } from '@/lib/dates'
import { capitalize, formatPrice, plural } from '@/lib/format'
import { eventService } from '@/services/eventService'
import type { CircleEvent, EventRegistration } from '@/types'
import { PhoneOtpFlow } from '@/components/auth/PhoneOtpFlow'
import { EventCard } from '@/components/cards/EventCard'
import { MobileBookingBar } from '@/components/booking/MobileBookingBar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { LoadingState } from '@/components/ui/Feedback'
import { Stepper } from '@/components/ui/GuestSelector'
import { Img } from '@/components/ui/Img'
import { Modal } from '@/components/ui/Modal'
import { Breadcrumb } from '@/components/ui/Typography'
import { coverSizes } from '@/lib/styles'
import NotFoundPage from '../NotFoundPage'

const longDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

function RsvpPanel({ event, registration, onRegistered, onCancelled }: { event: CircleEvent; registration: EventRegistration | null; onRegistered: (r: EventRegistration) => void; onCancelled: () => void }) {
  const { user } = useAuth()
  const toast = useToast()
  const [seats, setSeats] = useState(1)
  const [otpOpen, setOtpOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const past = new Date(event.endsAt) < new Date()
  const full = event.spotsLeft <= 0

  const register = async () => {
    setBusy(true)
    try {
      const reg = await eventService.register(event.id, seats)
      onRegistered(reg)
      toast({ tone: 'success', title: 'You’re on the list!', description: `${event.title} · ${plural(seats, 'spot')} reserved` })
    } catch (e) {
      toast({ tone: 'error', title: 'Couldn’t register', description: e instanceof Error ? e.message : undefined })
    } finally {
      setBusy(false)
    }
  }

  const cancel = async () => {
    if (!registration) return
    setBusy(true)
    try {
      await eventService.cancelRegistration(registration.id)
      onCancelled()
      toast({ tone: 'info', title: 'Registration cancelled' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div id="rsvp" className="scroll-mt-[calc(var(--nav-h)+1rem)] rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-3xl font-semibold">{event.price === 0 ? 'Free' : formatPrice(event.price)}</p>
        {event.price > 0 && <span className="text-sm text-muted">per person</span>}
      </div>
      {!past && !full && <p className="mt-1 text-sm font-medium text-accent-text">{plural(event.spotsLeft, 'spot')} left of {event.capacity}</p>}

      {past ? (
        <p className="mt-5 rounded-xl bg-sand p-4 text-sm text-muted">This event has ended. See what’s coming up next.</p>
      ) : registration?.status === 'registered' ? (
        <m.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="mt-5 space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-success-soft p-4 text-success">
            <CalendarCheck2 className="mt-0.5 size-5 shrink-0" aria-hidden />
            <div>
              <p className="font-semibold">You’re registered</p>
              <p className="text-sm">{plural(registration.seats, 'spot')} reserved. Show your name at the front desk.</p>
            </div>
          </div>
          <Button variant="outline" fullWidth iconLeft={<CalendarPlus className="size-4" aria-hidden />} onClick={() => downloadIcs(event, window.location.href)}>
            Add to calendar
          </Button>
          <button type="button" onClick={cancel} disabled={busy} className="w-full text-center text-sm font-medium text-muted underline underline-offset-4 hover:text-danger">
            Can’t make it? Cancel registration
          </button>
        </m.div>
      ) : full ? (
        <p className="mt-5 rounded-xl bg-sand p-4 text-sm text-muted">This event is full. Spots sometimes open up, so check back closer to the date.</p>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-line px-4 py-3">
            <div>
              <p className="font-medium">Spots</p>
              <p className="text-xs text-muted">Bringing friends?</p>
            </div>
            <Stepper value={seats} onChange={setSeats} min={1} max={Math.min(4, event.spotsLeft)} label="Spots" />
          </div>
          {user ? (
            <Button fullWidth size="lg" onClick={register} loading={busy}>
              Register for event
            </Button>
          ) : (
            <Button fullWidth size="lg" onClick={() => setOtpOpen(true)}>
              Continue with OTP
            </Button>
          )}
          <p className="text-center text-xs text-muted">{event.price > 0 ? 'Pay at the venue (online payment coming soon).' : 'Free to attend. Registration helps us plan.'}</p>
        </div>
      )}

      <Modal open={otpOpen} onClose={() => setOtpOpen(false)} size="sm" title="Verify to register" description={`Register for ${event.title}`}>
        <PhoneOtpFlow
          heading={false}
          submitLabel="Verify & register"
          onVerified={() => {
            setOtpOpen(false)
            void register()
          }}
        />
      </Modal>
    </div>
  )
}

export default function EventDetailsPage() {
  const { eventId = '' } = useParams()
  const { status } = useAuth()
  const { data, loading } = useAsync(async () => {
    const [event, upcoming] = await Promise.all([eventService.getEvent(eventId), eventService.listEvents({ when: 'upcoming', limit: 4 })])
    return { event, more: upcoming.filter((e) => e.id !== eventId).slice(0, 3) }
  }, [eventId])
  const { data: myRegs, reload: reloadRegs } = useAsync(() => (status === 'authenticated' ? eventService.listMyRegistrations() : Promise.resolve([])), [status])
  const [localReg, setLocalReg] = useState<EventRegistration | null | undefined>(undefined)

  const event = data?.event
  useSeo({ title: event?.title ?? 'Event', description: event?.summary, image: event ? `${event.image.src}?w=1200&h=630&fit=crop&q=75` : undefined })

  if (loading) return <LoadingState label="Loading event" className="pt-[var(--nav-h)]" />
  if (!event) return <NotFoundPage title="Event not found" message="This event may have been moved or removed." />

  const registration = localReg !== undefined ? localReg : (myRegs?.find((r) => r.eventId === event.id && r.status === 'registered') ?? null)
  const facts = [
    { icon: CalendarDays, label: 'Date', value: longDate(event.startsAt) },
    { icon: Clock, label: 'Time', value: `${formatTime(event.startsAt)} – ${formatTime(event.endsAt)}` },
    { icon: MapPin, label: 'Where', value: event.venue.name },
    { icon: Ticket, label: 'Price', value: event.price === 0 ? 'Free' : `${formatPrice(event.price)} per person` },
    { icon: UsersRound, label: 'Capacity', value: `${event.capacity} people` },
    { icon: Globe2, label: 'Open to', value: event.openToPublic ? 'Guests & the public' : 'In-house guests only' },
  ]

  return (
    <div className="pb-24 md:pb-0">
      <header className="on-dark relative isolate overflow-hidden bg-ink text-white">
        <Img image={event.image} priority width={2000} sizes={coverSizes.banner} className="absolute inset-0 -z-10 opacity-60" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-ink/20" aria-hidden />
        <div className="container-page pt-[calc(var(--nav-h)+1.25rem)] pb-12 sm:pb-16">
          <Breadcrumb tone="light" items={[{ label: 'Home', to: routes.home }, { label: 'Events', to: routes.events }, { label: event.title }]} />
          <div className="mt-24 sm:mt-40">
            <div className="flex flex-wrap gap-2">
              <Badge tone="accent">{capitalize(event.category)}</Badge>
              {!event.openToPublic && <Badge tone="light">Guests only</Badge>}
            </div>
            <h1 className="mt-4 max-w-4xl text-5xl leading-[0.95] font-semibold text-white sm:text-7xl">{event.title}</h1>
            <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-white/85">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="size-4" aria-hidden /> {longDate(event.startsAt)}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="size-4" aria-hidden /> {formatTime(event.startsAt)} – {formatTime(event.endsAt)}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="size-4" aria-hidden /> {event.venue.name}
              </span>
            </p>
          </div>
        </div>
      </header>

      <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16 lg:py-16">
        <div className="min-w-0 space-y-14">
          <section aria-labelledby="about-event">
            <h2 id="about-event" className="text-2xl font-semibold sm:text-3xl">
              About the event
            </h2>
            <p className="mt-4 text-xl leading-relaxed">{event.summary}</p>
            <div className="mt-4 space-y-4 text-lg leading-relaxed text-muted">
              {event.description.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </section>

          <section aria-labelledby="expect-heading">
            <h2 id="expect-heading" className="text-2xl font-semibold sm:text-3xl">
              What to expect
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {event.whatToExpect.map((w) => (
                <li key={w} className="flex gap-3 rounded-xl bg-sand p-4">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden /> {w}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="details-heading">
            <h2 id="details-heading" className="text-2xl font-semibold sm:text-3xl">
              Event details
            </h2>
            <dl className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-3 bg-white p-4">
                  <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
                  <div>
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            {event.goodToKnow.length > 0 && (
              <div className="mt-6">
                <h3 className="font-sans font-semibold">Good to know</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
                  {event.goodToKnow.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section aria-labelledby="community-heading" className="rounded-3xl bg-ink p-6 text-white sm:p-8">
            <p className="eyebrow-light">The community</p>
            <h2 id="community-heading" className="mt-3 text-2xl font-semibold text-white sm:text-3xl">
              Hosted by {event.host.name}
            </h2>
            <p className="mt-1 text-sm text-white/60">{event.host.role}</p>
            <p className="mt-4 leading-relaxed text-white/75">
              {brand.name} events bring together the people staying in the house and people from around {event.venue.address.split(',').pop()?.trim() || 'the city'}. Expect solo travellers, students, remote workers and locals. Come on your own if you like; the hosts will introduce you to people.
            </p>
            <Link to={routes.bookingSearch} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent underline underline-offset-4">
              Staying with us? Most events are free for guests →
            </Link>
          </section>
        </div>

        <aside aria-label="Register">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]">
            <RsvpPanel
              event={event}
              registration={registration}
              onRegistered={(r) => {
                setLocalReg(r)
                reloadRegs()
              }}
              onCancelled={() => {
                setLocalReg(null)
                reloadRegs()
              }}
            />
          </div>
        </aside>
      </div>

      {data.more.length > 0 && (
        <section className="border-t border-line bg-sand/50 py-16 sm:py-20" aria-labelledby="more-events">
          <div className="container-page">
            <h2 id="more-events" className="text-3xl font-semibold sm:text-4xl">
              More coming up
            </h2>
            <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {data.more.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          </div>
        </section>
      )}

      {new Date(event.endsAt) > new Date() && (
        <MobileBookingBar
          caption={`${event.price === 0 ? 'Free' : formatPrice(event.price)} · ${plural(event.spotsLeft, 'spot')} left`}
          action={<Button onClick={() => document.getElementById('rsvp')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{registration ? 'You’re in ✓' : 'RSVP'}</Button>}
        />
      )}
    </div>
  )
}
