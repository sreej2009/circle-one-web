import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, MessageCircle, Printer, UserRound } from 'lucide-react'
import { brand } from '@/config/brand'
import { bookingConfig } from '@/config/booking'
import { routes } from '@/config/site'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { formatLong, nightsBetween, todayISO } from '@/lib/dates'
import { capitalize, formatPhone, plural } from '@/lib/format'
import { unitLabel } from '@/lib/pricing'
import { bookingService } from '@/services/bookingService'
import { PriceBreakdown } from '@/components/booking/PriceBreakdown'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState, LoadingState } from '@/components/ui/Feedback'
import { Img } from '@/components/ui/Img'
import { Modal } from '@/components/ui/Modal'

function refundFor(checkIn: string): string {
  const hours = nightsBetween(todayISO(), checkIn) * 24
  const [full, half, none] = bookingConfig.cancellation.tiers
  return hours > 72 ? full.refund : hours >= 24 ? half.refund : none.refund
}

export default function AccountBookingDetailPage() {
  const { bookingId = '' } = useParams()
  const toast = useToast()
  const { data: booking, loading, reload } = useAsync(() => bookingService.getBooking(bookingId), [bookingId])
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  if (loading) return <LoadingState variant="inline" label="Loading booking" />
  if (!booking)
    return (
      <EmptyState
        title="Booking not found"
        description="It may belong to a different account. Log in with the number you booked with."
        action={
          <Link to={routes.accountBookings} className="font-semibold underline underline-offset-4">
            Back to bookings
          </Link>
        }
      />
    )

  const upcoming = booking.checkIn > todayISO()
  const canCancel = upcoming && (booking.status === 'confirmed' || booking.status === 'pending')

  const cancel = async () => {
    setCancelling(true)
    try {
      await bookingService.cancelBooking(booking.id)
      toast({ tone: 'info', title: 'Booking cancelled', description: booking.status === 'confirmed' ? `Refund: ${refundFor(booking.checkIn)}. ${bookingConfig.cancellation.refundTimeline}` : undefined })
      setConfirmCancel(false)
      reload()
    } finally {
      setCancelling(false)
    }
  }

  const guests = [{ name: booking.primaryGuest.fullName, meta: 'Primary guest' }, ...booking.additionalGuests.map((g) => ({ name: g.fullName, meta: g.nationality }))]

  return (
    <div className="space-y-6">
      <Link to={routes.accountBookings} className="print-hidden inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Back to My Bookings
      </Link>

      <article className="overflow-hidden rounded-3xl border border-line bg-white">
        <div className="relative h-44 sm:h-56">
          <Img image={booking.roomImage} width={1200} sizes="(min-width: 1024px) 60vw, 100vw" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden />
          <div className="absolute right-5 bottom-5 left-5 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={booking.status} />
              <span className="font-mono text-xs text-white/75">#{booking.reference}</span>
              {booking.isSample && <span className="rounded-full bg-white/20 px-2 py-0.5 text-[0.65rem] font-semibold">Sample data</span>}
            </div>
            <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">{booking.roomName}</h1>
            <p className="text-white/80">{booking.propertyName}</p>
          </div>
        </div>

        {booking.status === 'pending' && (
          <div className="flex items-start gap-3 border-b border-line bg-warning-soft px-5 py-4 text-sm text-warning sm:px-8">
            <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
            Payment wasn’t completed for this booking, so the beds are only held for a short time. Contact the front desk to finish paying.
          </div>
        )}

        <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-8">
            <dl className="grid grid-cols-2 gap-4">
              {[
                ['Check-in', `${formatLong(booking.checkIn)}`, `From ${bookingConfig.checkInTime}`],
                ['Check-out', `${formatLong(booking.checkOut)}`, `By ${bookingConfig.checkOutTime}`],
                ['Room', unitLabel(booking.bookingUnit, booking.units), plural(booking.nights, 'night')],
                ['Guests', plural(booking.guests, 'guest'), booking.primaryGuest.fullName],
              ].map(([k, v, sub]) => (
                <div key={k} className="rounded-2xl bg-sand p-4">
                  <dt className="text-xs text-muted">{k}</dt>
                  <dd className="mt-1 font-semibold">{v}</dd>
                  <dd className="text-sm text-muted">{sub}</dd>
                </div>
              ))}
            </dl>

            <section aria-labelledby="guests-heading">
              <h2 id="guests-heading" className="text-lg font-semibold">
                Guests
              </h2>
              <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
                {guests.map((g, i) => (
                  <li key={`${g.name}-${i}`} className="flex items-center gap-3 p-4">
                    <UserRound className="size-4 text-muted" aria-hidden />
                    <span className="font-medium">{g.name || 'Guest'}</span>
                    <span className="ml-auto text-sm text-muted">{g.meta}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-muted">
                Contact: {formatPhone(booking.primaryGuest.mobile)}
                {booking.primaryGuest.email && ` · ${booking.primaryGuest.email}`}
              </p>
            </section>

            <section aria-labelledby="policy-heading">
              <h2 id="policy-heading" className="text-lg font-semibold">
                Cancellation policy
              </h2>
              <ul className="mt-3 space-y-1.5 text-sm text-muted">
                {bookingConfig.cancellation.tiers.map((t) => (
                  <li key={t.window}>
                    {t.window}: <span className="font-medium text-ink">{t.refund}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="font-semibold">Payment summary</p>
                <Badge tone={booking.payment ? 'success' : booking.status === 'cancelled' ? 'neutral' : 'warning'}>{booking.payment ? 'Paid' : booking.status === 'cancelled' ? 'Not charged' : 'Payment pending'}</Badge>
              </div>
              <PriceBreakdown quote={booking.quote} compact />
              {booking.payment && (
                <p className="mt-3 text-xs text-muted">
                  Paid via {booking.payment.method === 'netbanking' ? 'Net banking' : booking.payment.method.toUpperCase()} on {formatLong(booking.payment.paidAt.slice(0, 10))}
                </p>
              )}
            </div>
            <div className="print-hidden space-y-2">
              <Button variant="outline" fullWidth onClick={() => window.print()} iconLeft={<Printer className="size-4" aria-hidden />}>
                View / print confirmation
              </Button>
              <a href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(`Hi! Question about booking ${booking.reference}`)}`} target="_blank" rel="noreferrer" className="flex h-11 w-full items-center justify-center gap-2 rounded-full text-[0.95rem] font-semibold hover:bg-sand">
                <MessageCircle className="size-4" aria-hidden /> Message the front desk
              </a>
              {canCancel && (
                <button type="button" onClick={() => setConfirmCancel(true)} className="w-full py-2 text-sm font-medium text-danger underline underline-offset-4">
                  Cancel booking
                </button>
              )}
            </div>
          </aside>
        </div>
      </article>

      <Modal
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        size="sm"
        title="Cancel this booking?"
        description={`${booking.roomName} · ${formatLong(booking.checkIn)}`}
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setConfirmCancel(false)}>
              Keep booking
            </Button>
            <Button variant="dark" className="bg-danger hover:bg-danger/90" onClick={cancel} loading={cancelling}>
              Yes, cancel
            </Button>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          {booking.status === 'confirmed' ? (
            <>
              Based on our policy you’ll receive: <strong className="text-ink">{capitalize(refundFor(booking.checkIn).toLowerCase())}</strong>. {bookingConfig.cancellation.refundTimeline}
            </>
          ) : (
            'This booking hasn’t been paid for, so nothing will be charged.'
          )}
        </p>
      </Modal>
    </div>
  )
}
