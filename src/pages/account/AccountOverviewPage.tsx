import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, CalendarHeart, Pencil, Plus, Sparkles } from 'lucide-react'
import { routes } from '@/config/site'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { genderOptions, nationalities } from '@/data/reference'
import { useAsync } from '@/hooks/useAsync'
import { formatEventDate, formatLong, formatRange, formatTime, nightsBetween, todayISO } from '@/lib/dates'
import { formatPhone, plural } from '@/lib/format'
import { isEmail } from '@/lib/validation'
import { bookingService } from '@/services/bookingService'
import { eventService } from '@/services/eventService'
import type { User } from '@/types'
import { BookingCard } from '@/components/cards/BookingCard'
import { StatusBadge } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, LoadingState } from '@/components/ui/Feedback'
import { Img } from '@/components/ui/Img'
import { Input, RadioChips, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'

function ProfileModal({ user, open, onClose }: { user: User; open: boolean; onClose: () => void }) {
  const { updateProfile } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState({ name: user.name, email: user.email, dob: user.dob, gender: user.gender, nationality: user.nationality })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (form.email && !isEmail(form.email)) {
      setError('Enter a valid email address')
      return
    }
    setSaving(true)
    try {
      await updateProfile(form)
      toast({ tone: 'success', title: 'Profile updated' })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit profile" description="Used to pre-fill your bookings">
      <form onSubmit={save} className="grid gap-4" noValidate>
        <Input label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
        <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={error} autoComplete="email" />
        <Input label="Mobile number" value={formatPhone(user.phone)} disabled hint="Your login number can’t be changed here." />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Date of birth" type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
          <Select label="Nationality" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} options={nationalities.map((n) => ({ value: n, label: n }))} />
        </div>
        <RadioChips label="Gender" name="profile-gender" value={form.gender} onChange={(gender) => setForm({ ...form, gender })} options={genderOptions} />
        <div className="mt-2 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" loading={saving}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function AccountOverviewPage() {
  const { user } = useAuth()
  const [editing, setEditing] = useState(false)
  const { data, loading } = useAsync(async () => {
    const [bookings, regs, events] = await Promise.all([bookingService.listMyBookings(), eventService.listMyRegistrations(), eventService.listEvents({ when: 'upcoming' })])
    return { bookings, regs, events }
  }, [])

  if (!user) return null
  if (loading || !data) return <LoadingState variant="inline" label="Loading your dashboard" />

  const today = todayISO()
  const upcoming = data.bookings.filter((b) => (b.status === 'confirmed' || b.status === 'pending') && b.checkOut >= today).sort((a, b) => a.checkIn.localeCompare(b.checkIn))
  const next = upcoming[0]
  const myEvents = data.regs
    .filter((r) => r.status === 'registered')
    .map((r) => ({ reg: r, event: data.events.find((e) => e.id === r.eventId) }))
    .filter((x): x is { reg: typeof x.reg; event: NonNullable<typeof x.event> } => !!x.event)
  const firstName = user.name ? user.name.split(' ')[0] : ''
  const daysUntil = next ? nightsBetween(today, next.checkIn) : 0

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-semibold sm:text-4xl">{firstName ? `Hey ${firstName}` : 'Welcome to the Circle'}</h1>
        <p className="mt-2 text-muted">{next ? `Your next stay is ${daysUntil === 0 ? 'today' : `in ${plural(daysUntil, 'day')}`}.` : 'No upcoming stays yet. Your bunk is a few taps away.'}</p>
      </div>

      <section aria-labelledby="next-stay">
        <h2 id="next-stay" className="sr-only">
          Upcoming stay
        </h2>
        {next ? (
          <Link to={routes.accountBooking(next.id)} className="group relative block overflow-hidden rounded-3xl bg-ink text-white">
            <Img image={next.roomImage} width={1200} sizes="(min-width: 1024px) 60vw, 100vw" className="absolute inset-0 opacity-45 transition-transform duration-700 group-hover:scale-[1.03]" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" aria-hidden />
            <div className="relative p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={next.status} />
                <span className="font-mono text-xs text-white/60">#{next.reference}</span>
              </div>
              <p className="mt-6 text-sm text-white/70">Upcoming stay · {next.propertyName}</p>
              <p className="mt-1 font-display text-3xl font-semibold sm:text-4xl">{next.roomName}</p>
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-white/85">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4" aria-hidden /> {formatLong(next.checkIn)} → {formatLong(next.checkOut)}
                </span>
                <span>{plural(next.guests, 'guest')}</span>
              </p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                View booking <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </div>
          </Link>
        ) : (
          <EmptyState icon={<Sparkles className="size-5" aria-hidden />} title="No upcoming stays" description="Dorm beds from just a few hundred rupees a night, and events most evenings." action={<ButtonLink to={routes.bookingSearch}>Book a stay</ButtonLink>} />
        )}
      </section>

      <section aria-labelledby="recent-bookings">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="recent-bookings" className="text-xl font-semibold">
            Booking history
          </h2>
          <Link to={routes.accountBookings} className="text-sm font-medium underline underline-offset-4">
            View all
          </Link>
        </div>
        {data.bookings.length ? (
          <div className="space-y-3">
            {data.bookings.slice(0, 3).map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        ) : (
          <EmptyState title="No bookings yet" />
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section aria-labelledby="my-events" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="my-events" className="text-xl font-semibold">
              Event registrations
            </h2>
            <Link to={routes.accountEvents} className="text-sm font-medium underline underline-offset-4">
              Manage
            </Link>
          </div>
          {myEvents.length ? (
            <ul className="divide-y divide-line">
              {myEvents.slice(0, 3).map(({ reg, event }) => (
                <li key={reg.id}>
                  <Link to={routes.event(event.id)} className="flex items-center gap-3 py-3 hover:opacity-80">
                    <div className="size-12 shrink-0 overflow-hidden rounded-lg">
                      <Img image={event.image} aspect={1} width={120} sizes="48px" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{event.title}</p>
                      <p className="text-sm text-muted">
                        {formatEventDate(event.startsAt)} · {formatTime(event.startsAt)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-4 text-sm text-muted">
              <p>You haven’t registered for any upcoming events.</p>
              <Link to={routes.events} className="mt-3 inline-flex items-center gap-1.5 font-semibold text-ink">
                <CalendarHeart className="size-4" aria-hidden /> Browse events
              </Link>
            </div>
          )}
        </section>

        <section aria-labelledby="profile" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="profile" className="text-xl font-semibold">
              Profile
            </h2>
            <Button variant="outline" size="sm" onClick={() => setEditing(true)} iconLeft={user.name ? <Pencil className="size-3.5" aria-hidden /> : <Plus className="size-3.5" aria-hidden />}>
              {user.name ? 'Edit' : 'Complete profile'}
            </Button>
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {[
              ['Name', user.name || '—'],
              ['Mobile', formatPhone(user.phone)],
              ['Email', user.email || '—'],
              ['Nationality', user.nationality || '—'],
            ].map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-muted">{k}</dt>
                <dd className="truncate font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          {upcoming.length > 1 && <p className="mt-4 text-xs text-muted">{plural(upcoming.length, 'upcoming stay')} · {formatRange(upcoming[0].checkIn, upcoming[upcoming.length - 1].checkOut)}</p>}
        </section>
      </div>

      {editing && <ProfileModal user={user} open={editing} onClose={() => setEditing(false)} />}
    </div>
  )
}
