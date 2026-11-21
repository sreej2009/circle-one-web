import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, MessageSquareText, ShieldCheck } from 'lucide-react'
import { bookingConfig } from '@/config/booking'
import { useAuth } from '@/context/AuthContext'
import { useCountdown } from '@/hooks/useUi'
import { formatPhone } from '@/lib/format'
import { isIndianMobile, normalizeMobile } from '@/lib/validation'
import { isMockAuth, MOCK_OTP, type OtpRequest } from '@/services/authService'
import type { User } from '@/types'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { OTPInput } from '@/components/ui/OTPInput'

/**
 * Two-step phone verification used by /login, /booking/verify and event RSVP.
 * `phone` + `autoSend` skips the number step (booking flow already has it).
 */
export function PhoneOtpFlow({
  phone: initialPhone = '',
  autoSend = false,
  onVerified,
  onChangeNumber,
  submitLabel = 'Verify',
  heading = true,
}: {
  phone?: string
  autoSend?: boolean
  onVerified: (user: User) => void
  /** If provided, "Change number" calls this instead of returning to the phone step. */
  onChangeNumber?: () => void
  submitLabel?: string
  heading?: boolean
}) {
  const { requestOtp, verifyOtp } = useAuth()
  const [phone, setPhone] = useState(normalizeMobile(initialPhone))
  const [phoneError, setPhoneError] = useState('')
  const [request, setRequest] = useState<OtpRequest | null>(null)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [resendAt, setResendAt] = useState(0)
  const secondsLeft = useCountdown(resendAt)
  const sentOnce = useRef(false)

  const send = useCallback(
    async (target: string) => {
      setSending(true)
      setCodeError('')
      try {
        const r = await requestOtp(target)
        setRequest(r)
        setCode('')
        setResendAt(Date.now() + r.resendAfterSeconds * 1000)
      } catch (e) {
        setPhoneError(e instanceof Error ? e.message : 'Could not send the code. Try again.')
      } finally {
        setSending(false)
      }
    },
    [requestOtp],
  )

  useEffect(() => {
    if (autoSend && initialPhone && !sentOnce.current) {
      sentOnce.current = true
      void send(initialPhone)
    }
  }, [autoSend, initialPhone, send])

  const submitPhone = (e: FormEvent) => {
    e.preventDefault()
    if (!isIndianMobile(phone)) {
      setPhoneError('Enter a valid 10-digit Indian mobile number')
      return
    }
    setPhoneError('')
    void send(phone)
  }

  const verify = async (value = code) => {
    if (!request) return
    if (value.length !== bookingConfig.otp.length) {
      setCodeError(`Enter the ${bookingConfig.otp.length}-digit code`)
      return
    }
    setVerifying(true)
    setCodeError('')
    try {
      const user = await verifyOtp(request.requestId, value)
      onVerified(user)
    } catch (e) {
      setCodeError(e instanceof Error ? e.message : 'Verification failed')
      setCode('')
    } finally {
      setVerifying(false)
    }
  }

  // ---- Step 1: phone number ----
  if (!request) {
    if (autoSend && initialPhone && !phoneError) {
      return (
        <div className="flex items-center gap-3 py-6 text-muted" role="status">
          <MessageSquareText className="size-5 animate-pulse" aria-hidden /> Sending a code to {formatPhone(initialPhone)}…
        </div>
      )
    }
    return (
      <form onSubmit={submitPhone} noValidate className="space-y-5">
        {heading && (
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Log in or sign up</h2>
            <p className="mt-2 text-muted">We’ll text you a one-time code. No passwords to remember.</p>
          </div>
        )}
        <Input
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          prefix="+91"
          placeholder="98765 43210"
          value={phone}
          maxLength={14}
          onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ''))}
          error={phoneError}
          autoFocus
        />
        <Button type="submit" fullWidth size="lg" loading={sending}>
          Send code
        </Button>
        <p className="text-center text-xs leading-relaxed text-muted">By continuing you agree to our Terms and Privacy Policy. Standard SMS rates may apply.</p>
      </form>
    )
  }

  // ---- Step 2: code ----
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void verify()
      }}
      noValidate
      className="space-y-6"
    >
      {heading && (
        <div>
          <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-accent/15 text-accent-text">
            <ShieldCheck className="size-6" aria-hidden />
          </span>
          <h2 className="text-2xl font-semibold sm:text-3xl">Verify your number</h2>
          <p className="mt-2 text-muted">
            We’ve sent a verification code to <span className="font-semibold whitespace-nowrap text-ink">{formatPhone(request.phone)}</span>
          </p>
        </div>
      )}
      <div>
        <OTPInput length={bookingConfig.otp.length} value={code} onChange={setCode} onComplete={(v) => void verify(v)} error={!!codeError} disabled={verifying} autoFocus />
        {codeError && (
          <p role="alert" className="mt-2 text-sm font-medium text-danger">
            {codeError}
          </p>
        )}
        {isMockAuth && (
          <p className="mt-3 rounded-lg bg-warning-soft px-3 py-2 text-xs text-warning">
            Demo mode: no SMS is sent. Use code <strong className="font-mono tracking-widest">{MOCK_OTP}</strong>.
          </p>
        )}
      </div>
      <Button type="submit" fullWidth size="lg" loading={verifying} disabled={code.length !== bookingConfig.otp.length}>
        {submitLabel}
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <button
          type="button"
          onClick={() => {
            if (onChangeNumber) onChangeNumber()
            else {
              setRequest(null)
              setCode('')
            }
          }}
          className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden /> Change number
        </button>
        {secondsLeft > 0 ? (
          <span className="text-muted tabular-nums" aria-live="polite">
            Resend code in 0:{String(secondsLeft).padStart(2, '0')}
          </span>
        ) : (
          <button type="button" onClick={() => void send(request.phone)} disabled={sending} className="font-semibold underline decoration-ink/25 underline-offset-4 hover:decoration-accent disabled:opacity-50">
            {sending ? 'Sending…' : 'Resend OTP'}
          </button>
        )}
      </div>
    </form>
  )
}
