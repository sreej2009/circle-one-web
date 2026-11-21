import { useMemo, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Info, UserRound } from 'lucide-react'
import { bookingConfig } from '@/config/booking'
import { routes } from '@/config/site'
import { useAuth } from '@/context/AuthContext'
import { useBooking } from '@/context/BookingContext'
import { useSeo } from '@/hooks/useSeo'
import { genderOptions, nationalities } from '@/data/reference'
import { addDays, todayISO } from '@/lib/dates'
import { formatPrice } from '@/lib/format'
import { hasErrors, normalizeMobile, validateAdditionalGuest, validatePrimaryGuest, type Errors } from '@/lib/validation'
import type { AdditionalGuest, GuestDetails, PriceQuote, Room } from '@/types'
import { BookingSummary } from '@/components/booking/BookingSummary'
import { MobileBookingBar } from '@/components/booking/MobileBookingBar'
import { Button } from '@/components/ui/Button'
import { ErrorState, LoadingState } from '@/components/ui/Feedback'
import { Input, RadioChips, Select } from '@/components/ui/Input'
import { useCheckout } from './useCheckout'

const emptyGuest: GuestDetails = { fullName: '', mobile: '', email: '', dob: '', gender: '', nationality: 'Indian' }
const nationalityOptions = nationalities.map((n) => ({ value: n, label: n }))

export default function GuestDetailsPage() {
  useSeo({ title: 'Guest details', noIndex: true })
  const { status } = useAuth()
  const { ready, room, quote, loading, error, reload } = useCheckout()

  if (!ready) return <Navigate to={routes.bookingSearch} replace />
  // Wait for the session too, so the form can be pre-filled from the profile on first render.
  if (loading || status === 'loading') return <LoadingState label="Preparing your booking" />
  if (error || !room)
    return (
      <div className="container-page py-12">
        <ErrorState message={error?.message ?? 'Room not found'} onRetry={reload} />
      </div>
    )
  return <GuestDetailsForm room={room} quote={quote} />
}

function GuestDetailsForm({ room, quote }: { room: Room; quote?: PriceQuote }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { draft, setGuests, markVerified } = useBooking()

  const additionalCount = Math.max(0, draft.search.guests - 1)
  // Prefill from the saved draft, else from the signed-in profile.
  const [primary, setPrimary] = useState<GuestDetails>(
    () =>
      draft.primaryGuest ??
      (user ? { fullName: user.name, mobile: user.phone, email: user.email, dob: user.dob, gender: user.gender, nationality: user.nationality || 'Indian' } : emptyGuest),
  )
  const [others, setOthers] = useState<AdditionalGuest[]>(() => Array.from({ length: additionalCount }, (_, i) => draft.additionalGuests[i] ?? { fullName: '', gender: '', nationality: 'Indian' }))
  const [submitted, setSubmitted] = useState(false)

  const primaryErrors: Errors<GuestDetails> = useMemo(() => (submitted ? validatePrimaryGuest(primary, room) : {}), [submitted, primary, room])
  const otherErrors = useMemo(() => (submitted ? others.map((g) => validateAdditionalGuest(g, room)) : []), [submitted, others, room])

  const set = (patch: Partial<GuestDetails>) => setPrimary((p) => ({ ...p, ...patch }))
  const setOther = (i: number, patch: Partial<AdditionalGuest>) => setOthers((list) => list.map((g, j) => (j === i ? { ...g, ...patch } : g)))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const pErr = validatePrimaryGuest(primary, room)
    const oErr = others.map((g) => validateAdditionalGuest(g, room))
    if (hasErrors(pErr) || oErr.some(hasErrors)) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
      return
    }
    const clean = { ...primary, mobile: normalizeMobile(primary.mobile), fullName: primary.fullName.trim(), email: primary.email.trim() }
    setGuests(clean, others.map((g) => ({ ...g, fullName: g.fullName.trim() })))
    // Already signed in with this number → no need to re-verify.
    if (user && normalizeMobile(user.phone) === clean.mobile) {
      markVerified(clean.mobile)
      navigate(routes.bookingPayment)
    } else {
      navigate(routes.bookingVerify)
    }
  }

  const maxDob = addDays(todayISO(), -365 * bookingConfig.minGuestAge)

  return (
    <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-8 py-8 pb-28 sm:py-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12 lg:pb-12">
      <form onSubmit={submit} noValidate className="min-w-0 space-y-8" id="guest-form">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Who’s staying?</h1>
          <p className="mt-2 text-muted">Enter details exactly as they appear on your government ID. You’ll show it at check-in.</p>
        </div>

        <section className="rounded-2xl border border-line bg-white p-5 sm:p-6" aria-labelledby="primary-heading">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-ink text-white">
              <UserRound className="size-4" aria-hidden />
            </span>
            <div>
              <h2 id="primary-heading" className="text-lg font-semibold">
                Primary guest
              </h2>
              <p className="text-sm text-muted">We’ll send the confirmation to this person</p>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Full name" autoComplete="name" value={primary.fullName} onChange={(e) => set({ fullName: e.target.value })} error={primaryErrors.fullName} className="sm:col-span-2" placeholder="As on your ID" />
            <Input
              label="Mobile number"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              prefix="+91"
              value={primary.mobile}
              onChange={(e) => set({ mobile: e.target.value.replace(/[^\d\s]/g, '') })}
              error={primaryErrors.mobile}
              hint="We’ll verify this with a one-time code"
              maxLength={14}
            />
            <Input label="Email" type="email" autoComplete="email" value={primary.email} onChange={(e) => set({ email: e.target.value })} error={primaryErrors.email} placeholder="you@example.com" />
            <Input label="Date of birth" type="date" autoComplete="bday" max={maxDob} value={primary.dob} onChange={(e) => set({ dob: e.target.value })} error={primaryErrors.dob} hint={`Guests must be ${bookingConfig.minGuestAge}+`} />
            <Select label="Nationality" value={primary.nationality} onChange={(e) => set({ nationality: e.target.value })} options={nationalityOptions} placeholder="Select" error={primaryErrors.nationality} />
            <RadioChips label="Gender" name="primary-gender" value={primary.gender} onChange={(gender) => set({ gender })} options={genderOptions} error={primaryErrors.gender} className="sm:col-span-2" />
          </div>
          {room.gender === 'female' && (
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-sand p-3 text-sm text-muted">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> This is a women-only dorm. All guests on this booking must be female.
            </p>
          )}
          {primary.nationality && primary.nationality !== 'Indian' && (
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-sand p-3 text-sm text-muted">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> Foreign nationals: please carry your passport and a valid visa. We register Form C on your behalf at check-in.
            </p>
          )}
        </section>

        {others.map((g, i) => (
          <section key={i} className="rounded-2xl border border-line bg-white p-5 sm:p-6" aria-labelledby={`guest-${i}-heading`}>
            <h2 id={`guest-${i}-heading`} className="mb-5 text-lg font-semibold">
              Guest {i + 2}
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Full name" value={g.fullName} onChange={(e) => setOther(i, { fullName: e.target.value })} error={otherErrors[i]?.fullName} placeholder="As on their ID" />
              <Select label="Nationality" value={g.nationality} onChange={(e) => setOther(i, { nationality: e.target.value })} options={nationalityOptions} placeholder="Select" error={otherErrors[i]?.nationality} />
              <RadioChips label="Gender" name={`guest-${i}-gender`} value={g.gender} onChange={(gender) => setOther(i, { gender })} options={genderOptions} error={otherErrors[i]?.gender} className="sm:col-span-2" />
            </div>
          </section>
        ))}

        <div className="hidden items-center justify-between gap-4 md:flex">
          <p className="text-sm text-muted">Next: verify your mobile number</p>
          <Button type="submit" size="lg" iconRight={<ArrowRight className="size-4" aria-hidden />}>
            Continue
          </Button>
        </div>
      </form>

      <div className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)] lg:self-start">
        <BookingSummary room={room} search={draft.search} units={draft.units} quote={quote} />
      </div>

      <MobileBookingBar
        caption={quote ? `Total ${formatPrice(quote.total)}` : undefined}
        action={
          <Button type="submit" form="guest-form" iconRight={<ArrowRight className="size-4" aria-hidden />}>
            Continue
          </Button>
        }
      />
    </div>
  )
}
