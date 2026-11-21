import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Building2, CreditCard, FlaskConical, Lock, ShieldCheck, Smartphone } from 'lucide-react'
import { bookingConfig } from '@/config/booking'
import { routes } from '@/config/site'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { netBankingBanks } from '@/data/reference'
import { cn, formatPhone, formatPrice } from '@/lib/format'
import { normalizeMobile } from '@/lib/validation'
import { bookingService } from '@/services/bookingService'
import { isMockPayments, paymentService, type MockOutcome } from '@/services/paymentService'
import type { PaymentMethod } from '@/types'
import { BookingSummary } from '@/components/booking/BookingSummary'
import { MobileBookingBar } from '@/components/booking/MobileBookingBar'
import { Button } from '@/components/ui/Button'
import { ErrorState, LoadingState } from '@/components/ui/Feedback'
import { Input, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { useCheckout } from './useCheckout'

const methods: { id: PaymentMethod; label: string; sub: string; icon: ReactNode }[] = [
  { id: 'upi', label: 'UPI', sub: 'Google Pay, PhonePe, Paytm or any UPI app', icon: <Smartphone className="size-5" aria-hidden /> },
  { id: 'card', label: 'Credit / Debit card', sub: 'Visa, Mastercard, RuPay, Amex', icon: <CreditCard className="size-5" aria-hidden /> },
  { id: 'netbanking', label: 'Net banking', sub: 'All major Indian banks', icon: <Building2 className="size-5" aria-hidden /> },
]

const UPI_RE = /^[\w.-]{2,}@[a-zA-Z]{2,}$/

type Stage = 'idle' | 'creating' | 'gateway' | 'processing'

export default function PaymentPage() {
  useSeo({ title: 'Payment', noIndex: true })
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const { draft, ready, room, quote, loading, error, reload, setPendingBooking, complete } = useCheckout()

  const [method, setMethod] = useState<PaymentMethod>('upi')
  const [upiId, setUpiId] = useState('')
  const [bank, setBank] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [stage, setStage] = useState<Stage>('idle')
  const [payError, setPayError] = useState('')
  const [gatewayOpen, setGatewayOpen] = useState(false)

  const guest = draft.primaryGuest
  // After payment the draft is cleared; send the guest to the confirmation, not back to search.
  if (draft.confirmed) return <Navigate to={routes.bookingSuccess} replace />
  if (!ready) return <Navigate to={routes.bookingSearch} replace />
  if (!guest) return <Navigate to={routes.bookingDetails} replace />
  if (!user || draft.verifiedPhone !== normalizeMobile(guest.mobile)) return <Navigate to={routes.bookingVerify} replace />
  if (loading) return <LoadingState label="Confirming price" />
  if (error || !room || !quote) return <div className="container-page py-12"><ErrorState message={error?.message ?? 'Could not load booking'} onRetry={reload} /></div>

  const validate = () => {
    if (method === 'upi' && upiId && !UPI_RE.test(upiId.trim())) return 'Enter a valid UPI ID, like name@okbank'
    if (method === 'netbanking' && !bank) return 'Select your bank'
    return ''
  }

  const startPayment = async () => {
    const err = validate()
    setFieldError(err)
    if (err) return
    setPayError('')
    setStage('creating')
    try {
      let bookingId = draft.pendingBookingId
      if (!bookingId) {
        const pending = await bookingService.createBooking({ search: draft.search, roomId: room.id, units: draft.units, primaryGuest: guest, additionalGuests: draft.additionalGuests })
        bookingId = pending.id
        setPendingBooking(bookingId)
      }
      if (isMockPayments) {
        setStage('gateway')
        setGatewayOpen(true)
      } else {
        await runCheckout(bookingId)
      }
    } catch (e) {
      setStage('idle')
      setPayError(e instanceof Error ? e.message : 'Something went wrong. You have not been charged.')
    }
  }

  const runCheckout = async (bookingId: string, outcome?: MockOutcome) => {
    setGatewayOpen(false)
    setStage('processing')
    try {
      const order = await paymentService.createOrder(bookingId, quote.total)
      const result = await paymentService.checkout(order, { method, upiId: upiId.trim() || undefined, bank: bank || undefined, name: guest.fullName, email: guest.email, phone: guest.mobile }, outcome)
      const confirmed = await paymentService.verify(result, method)
      complete(confirmed)
      toast({ tone: 'success', title: 'Payment successful', description: `Booking ${confirmed.reference} is confirmed.` })
      navigate(routes.bookingSuccess, { replace: true })
    } catch (e) {
      setStage('idle')
      setPayError(e instanceof Error ? e.message : 'Payment failed. You have not been charged.')
    }
  }

  const busy = stage !== 'idle'
  const payLabel = `Pay ${formatPrice(quote.total)}`

  return (
    <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-8 py-8 pb-28 sm:py-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12 lg:pb-12">
      <div className="min-w-0 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Payment</h1>
          <p className="mt-2 text-muted">
            Booking for <span className="font-medium text-ink">{guest.fullName}</span> · {formatPhone(guest.mobile)} <span className="text-success">✓ verified</span>
          </p>
        </div>

        <fieldset className="space-y-3" disabled={busy}>
          <legend className="mb-3 text-lg font-semibold">How would you like to pay?</legend>
          {methods.map((m) => {
            const active = method === m.id
            return (
              <div key={m.id} className={cn('rounded-2xl border bg-white transition-colors', active ? 'border-ink shadow-soft' : 'border-line hover:border-ink/30')}>
                <label className="flex cursor-pointer items-center gap-4 p-4 sm:p-5">
                  <input
                    type="radio"
                    name="method"
                    value={m.id}
                    checked={active}
                    onChange={() => {
                      setMethod(m.id)
                      setFieldError('')
                    }}
                    className="size-5 accent-[var(--brand-ink)]"
                  />
                  <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', active ? 'bg-accent text-ink' : 'bg-sand')}>{m.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{m.label}</span>
                    <span className="block text-sm text-muted">{m.sub}</span>
                  </span>
                </label>
                {active && (
                  <div className="border-t border-line px-4 pt-4 pb-5 sm:px-5">
                    {m.id === 'upi' && (
                      <Input
                        label="UPI ID"
                        optional
                        placeholder="yourname@okbank"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        error={fieldError}
                        hint="Leave blank to scan a QR or choose your UPI app on the next screen."
                        autoComplete="off"
                      />
                    )}
                    {m.id === 'card' && (
                      <p className="flex items-start gap-2 text-sm leading-relaxed text-muted">
                        <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
                        You’ll enter your card details in our payment partner’s secure window. {`Circle One`} never sees or stores your card number.
                      </p>
                    )}
                    {m.id === 'netbanking' && (
                      <Select label="Your bank" value={bank} onChange={(e) => setBank(e.target.value)} options={netBankingBanks.map((b) => ({ value: b, label: b }))} placeholder="Select bank" error={fieldError} />
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </fieldset>

        {payError && (
          <div role="alert" className="rounded-2xl border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
            <p className="font-semibold">Payment didn’t go through</p>
            <p className="mt-0.5">{payError}</p>
          </div>
        )}

        <div className="rounded-2xl bg-sand p-4 text-sm leading-relaxed text-muted">
          <p className="font-semibold text-ink">Cancellation policy</p>
          <p className="mt-1">
            {bookingConfig.cancellation.summary} {bookingConfig.cancellation.tiers[1].window}: {bookingConfig.cancellation.tiers[1].refund.toLowerCase()}. {bookingConfig.cancellation.tiers[2].window}: {bookingConfig.cancellation.tiers[2].refund.toLowerCase()}.
          </p>
        </div>

        <div className="hidden flex-col gap-3 md:flex">
          <Button size="lg" onClick={startPayment} loading={busy} className="self-start px-10">
            {stage === 'processing' ? 'Processing payment…' : payLabel}
          </Button>
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <ShieldCheck className="size-4 text-success" aria-hidden /> 256-bit encrypted. By paying you agree to the Terms and Cancellation Policy.
          </p>
        </div>
      </div>

      <div className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)] lg:self-start">
        <BookingSummary room={room} search={draft.search} units={draft.units} quote={quote} editable={!busy} />
      </div>

      <MobileBookingBar
        caption={`Total incl. ${quote.taxLabel}`}
        price={undefined}
        action={
          <Button onClick={startPayment} loading={busy}>
            {payLabel}
          </Button>
        }
      />

      {/* Demo-only stand-in for the gateway's hosted checkout. */}
      <Modal open={gatewayOpen} onClose={() => { setGatewayOpen(false); setStage('idle') }} title="Test payment gateway" description="Demo mode: no real payment is made." size="sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl bg-warning-soft p-3 text-sm text-warning">
            <FlaskConical className="size-5 shrink-0" aria-hidden />
            Razorpay, Cashfree or PayU checkout will open here once a gateway is connected.
          </div>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Amount</dt><dd className="font-semibold">{formatPrice(quote.total)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Method</dt><dd className="font-semibold">{methods.find((m) => m.id === method)?.label}</dd></div>
          </dl>
          <Button fullWidth size="lg" onClick={() => draft.pendingBookingId && runCheckout(draft.pendingBookingId, 'success')}>
            Simulate successful payment
          </Button>
          <Button fullWidth variant="outline" onClick={() => draft.pendingBookingId && runCheckout(draft.pendingBookingId, 'failure')}>
            Simulate failed payment
          </Button>
        </div>
      </Modal>
    </div>
  )
}
