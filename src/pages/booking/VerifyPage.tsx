import { Navigate, useNavigate } from 'react-router-dom'
import { routes } from '@/config/site'
import { useBooking } from '@/context/BookingContext'
import { useSeo } from '@/hooks/useSeo'
import { PhoneOtpFlow } from '@/components/auth/PhoneOtpFlow'

export default function VerifyPage() {
  useSeo({ title: 'Verify your number', noIndex: true })
  const navigate = useNavigate()
  const { draft, markVerified } = useBooking()

  if (!draft.roomId) return <Navigate to={routes.bookingSearch} replace />
  if (!draft.primaryGuest) return <Navigate to={routes.bookingDetails} replace />
  const phone = draft.primaryGuest.mobile

  return (
    <div className="container-page grid min-h-[calc(100dvh-var(--nav-h)-80px)] place-items-center py-10 sm:py-16">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-10">
        <PhoneOtpFlow
          phone={phone}
          autoSend
          submitLabel="Verify & continue"
          onChangeNumber={() => navigate(routes.bookingDetails)}
          onVerified={() => {
            markVerified(phone)
            navigate(routes.bookingPayment, { replace: true })
          }}
        />
      </div>
    </div>
  )
}
