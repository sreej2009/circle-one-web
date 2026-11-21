import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { BedDouble, CalendarHeart, Receipt } from 'lucide-react'
import { brand } from '@/config/brand'
import { routes } from '@/config/site'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { media } from '@/data/media'
import { useSeo } from '@/hooks/useSeo'
import { PhoneOtpFlow } from '@/components/auth/PhoneOtpFlow'
import { Img } from '@/components/ui/Img'

/** Only allow same-site relative redirects. */
const safeRedirect = (r: string | null) => (r && r.startsWith('/') && !r.startsWith('//') ? r : routes.account)

export default function LoginPage() {
  useSeo({ title: 'Log in', description: `Log in to ${brand.name} with your mobile number to manage bookings and event registrations.` })
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const redirect = safeRedirect(params.get('redirect'))

  if (user) return <Navigate to={redirect} replace />

  return (
    <div className="grid min-h-dvh pt-[var(--nav-h)] lg:grid-cols-2">
      <div className="on-dark relative hidden overflow-hidden bg-ink text-white lg:block">
        <Img image={media.mingle} width={1400} sizes="50vw" className="absolute inset-0 opacity-60" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" aria-hidden />
        <div className="absolute right-10 bottom-12 left-10">
          <p className="font-display text-5xl leading-[0.95] font-semibold">
            Welcome back <span className="serif-accent text-accent">to the Circle.</span>
          </p>
          <ul className="mt-8 space-y-3 text-white/80">
            <li className="flex items-center gap-3">
              <BedDouble className="size-5 text-accent" aria-hidden /> See upcoming stays and booking history
            </li>
            <li className="flex items-center gap-3">
              <CalendarHeart className="size-5 text-accent" aria-hidden /> Manage your event registrations
            </li>
            <li className="flex items-center gap-3">
              <Receipt className="size-5 text-accent" aria-hidden /> Download booking confirmations
            </li>
          </ul>
        </div>
      </div>
      <div className="grid place-items-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">
          <PhoneOtpFlow
            onVerified={(u) => {
              toast({ tone: 'success', title: u.name ? `Welcome back, ${u.name.split(' ')[0]}` : 'You’re logged in' })
              navigate(redirect, { replace: true })
            }}
          />
        </div>
      </div>
    </div>
  )
}
