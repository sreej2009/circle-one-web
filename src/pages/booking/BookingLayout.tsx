import { Suspense } from 'react'
import { Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { BookingSteps, type BookingStep } from '@/components/booking/BookingSteps'
import { LoadingState } from '@/components/ui/Feedback'

const stepByPath: Record<string, BookingStep> = {
  '/booking/guest-details': 'Details',
  '/booking/verify': 'Verify',
  '/booking/payment': 'Pay',
  '/booking/success': 'Done',
}

export default function BookingLayout() {
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const step: BookingStep = stepByPath[pathname] ?? (params.get('checkIn') && params.get('checkOut') ? 'Stay' : 'Search')

  return (
    <div className="min-h-dvh bg-sand/40 pt-[var(--nav-h)]">
      {step !== 'Done' && (
        <div className="print-hidden border-b border-line bg-white">
          <div className="container-page flex items-center gap-6 py-4 sm:py-5">
            <div className="min-w-0 flex-1">
              <BookingSteps current={step} />
            </div>
            <span className="hidden shrink-0 items-center gap-1.5 text-xs font-medium text-muted lg:inline-flex">
              <Lock className="size-3.5" aria-hidden /> Secure booking
            </span>
          </div>
        </div>
      )}
      <Suspense fallback={<LoadingState />}>
        <Outlet />
      </Suspense>
    </div>
  )
}
