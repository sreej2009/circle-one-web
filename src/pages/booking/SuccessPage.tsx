import { Navigate } from 'react-router-dom'
import { m } from 'framer-motion'
import { ArrowRight, CalendarHeart, Clock, Download, Home, IdCard, MessageCircle } from 'lucide-react'
import { brand } from '@/config/brand'
import { bookingConfig } from '@/config/booking'
import { routes } from '@/config/site'
import { useBooking } from '@/context/BookingContext'
import { useSeo } from '@/hooks/useSeo'
import { formatLong } from '@/lib/dates'
import { formatPhone, formatPrice, plural } from '@/lib/format'
import { unitLabel } from '@/lib/pricing'
import { PriceBreakdown } from '@/components/booking/PriceBreakdown'
import { Button, ButtonLink } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { Img } from '@/components/ui/Img'

const ease = [0.22, 1, 0.36, 1] as const

function SuccessMark() {
  return (
    <m.svg viewBox="0 0 96 96" className="size-24" aria-hidden initial="hidden" animate="show">
      <m.circle cx="48" cy="48" r="44" fill="var(--brand-accent)" variants={{ hidden: { scale: 0.4, opacity: 0 }, show: { scale: 1, opacity: 1, transition: { duration: 0.5, ease } } }} style={{ originX: '50%', originY: '50%' }} />
      <m.circle cx="48" cy="48" r="44" fill="none" stroke="var(--brand-accent)" strokeWidth="2" variants={{ hidden: { scale: 1, opacity: 0.6 }, show: { scale: 1.45, opacity: 0, transition: { duration: 1.1, ease: 'easeOut', delay: 0.35 } } }} style={{ originX: '50%', originY: '50%' }} />
      <m.path d="M30 49 L43 62 L67 36" fill="none" stroke="var(--brand-ink)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.45, ease, delay: 0.35 } } }} />
    </m.svg>
  )
}

export default function SuccessPage() {
  useSeo({ title: 'Booking confirmed', noIndex: true })
  const { draft } = useBooking()
  const b = draft.confirmed
  if (!b) return <Navigate to={routes.accountBookings} replace />

  const rows = [
    { label: 'Booking ID', value: <span className="font-mono">{b.reference}</span> },
    { label: 'Property', value: b.propertyName },
    { label: 'Room', value: `${b.roomName} · ${unitLabel(b.bookingUnit, b.units)}` },
    { label: 'Check-in', value: `${formatLong(b.checkIn)}, from ${bookingConfig.checkInTime}` },
    { label: 'Check-out', value: `${formatLong(b.checkOut)}, by ${bookingConfig.checkOutTime}` },
    { label: 'Guests', value: plural(b.guests, 'guest') },
    { label: 'Amount paid', value: <span className="font-semibold">{formatPrice(b.quote.total)}</span> },
  ]

  return (
    <div className="container-page py-10 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center text-center">
          <SuccessMark />
          <m.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.5 }}>
            <h1 className="mt-6 text-4xl font-semibold sm:text-5xl">Booking confirmed</h1>
            <p className="mx-auto mt-3 max-w-md text-lg text-muted">
              See you in {b.propertyName.replace(`${brand.name} `, '')}, {b.primaryGuest.fullName.split(' ')[0]}. We’ve sent the details to {b.primaryGuest.email} and {formatPhone(b.primaryGuest.mobile)}.
            </p>
          </m.div>
        </div>

        <m.article
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.7 }}
          className="mt-10 overflow-hidden rounded-3xl border border-line bg-white shadow-soft"
          aria-label="Booking confirmation"
        >
          <div className="relative h-40 sm:h-48">
            <Img image={b.roomImage} width={1200} sizes="(min-width: 768px) 48rem, 100vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" aria-hidden />
            <div className="absolute right-5 bottom-4 left-5 flex items-end justify-between gap-3 text-white">
              <p className="font-display text-2xl font-semibold">{b.roomName}</p>
              <StatusBadge status={b.status} />
            </div>
          </div>
          <div className="grid gap-8 p-5 sm:p-8 md:grid-cols-[1.3fr_1fr]">
            <dl className="divide-y divide-line">
              {rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-4 py-2.5 text-[0.95rem] first:pt-0">
                  <dt className="text-muted">{r.label}</dt>
                  <dd className="text-right">{r.value}</dd>
                </div>
              ))}
            </dl>
            <div className="rounded-2xl bg-sand p-5">
              <p className="mb-3 text-sm font-semibold">Payment</p>
              <PriceBreakdown quote={b.quote} compact />
              {b.payment && <p className="mt-3 text-xs text-muted">Paid via {b.payment.method.toUpperCase()} · Ref {b.payment.paymentId}</p>}
            </div>
          </div>
        </m.article>

        <div className="print-hidden mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <ButtonLink to={routes.accountBooking(b.id)} variant="dark" size="lg" iconRight={<ArrowRight className="size-4" aria-hidden />}>
            View booking
          </ButtonLink>
          <Button variant="outline" size="lg" onClick={() => window.print()} iconLeft={<Download className="size-4" aria-hidden />}>
            Download confirmation
          </Button>
          <ButtonLink to={routes.home} variant="ghost" size="lg" iconLeft={<Home className="size-4" aria-hidden />}>
            Back to home
          </ButtonLink>
        </div>

        <section className="print-hidden mt-14" aria-labelledby="next-heading">
          <h2 id="next-heading" className="text-2xl font-semibold">
            Before you arrive
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              { icon: IdCard, title: 'Bring your ID', text: 'Every guest needs a government photo ID. Foreign nationals need a passport and visa.' },
              { icon: Clock, title: `Check-in from ${bookingConfig.checkInTime}`, text: 'Arriving early? Leave your bags with us for free and go explore.' },
              { icon: MessageCircle, title: 'Questions?', text: `WhatsApp the front desk on ${brand.supportPhone}. We usually reply within minutes.` },
              { icon: CalendarHeart, title: 'Plan your evenings', text: 'See what’s on at the house during your stay and save a spot.' },
            ].map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                <Icon className="mt-0.5 size-5 shrink-0 text-accent-text" aria-hidden />
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 text-center">
            <ButtonLink to={routes.events} variant="link">
              See events during your stay
            </ButtonLink>
          </div>
        </section>
      </div>
    </div>
  )
}
