import { Suspense } from 'react'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { BedDouble, CalendarHeart, LayoutDashboard, LogOut } from 'lucide-react'
import { routes } from '@/config/site'
import { useAuth } from '@/context/AuthContext'
import { useSeo } from '@/hooks/useSeo'
import { useSignOut } from '@/hooks/useSignOut'
import { cn, formatPhone } from '@/lib/format'
import { LoadingState } from '@/components/ui/Feedback'

const nav = [
  { to: routes.account, label: 'Overview', icon: LayoutDashboard, end: true },
  { to: routes.accountBookings, label: 'Bookings', icon: BedDouble, end: false },
  { to: routes.accountEvents, label: 'Events', icon: CalendarHeart, end: false },
]

export default function AccountLayout() {
  useSeo({ title: 'My account', noIndex: true })
  const { user, status } = useAuth()
  const { pathname } = useLocation()
  const signOut = useSignOut()

  if (status === 'loading') return <LoadingState label="Loading your account" className="pt-[var(--nav-h)]" />
  if (!user) return <Navigate to={`${routes.login}?redirect=${encodeURIComponent(pathname)}`} replace />

  const initials = (user.name || 'Guest')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="bg-sand/40 pt-[var(--nav-h)]">
      <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-8 py-8 sm:py-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
        <aside className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:self-start">
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink font-display text-lg font-semibold text-white" aria-hidden>
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.name || 'Welcome'}</p>
              <p className="truncate text-sm text-muted">{formatPhone(user.phone)}</p>
            </div>
          </div>
          <nav aria-label="Account" className="no-scrollbar -mx-4 mt-6 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
            {nav.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn('flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-[0.95rem] font-medium transition-colors', isActive ? 'bg-ink text-white' : 'text-ink/75 hover:bg-white hover:text-ink')
                }
              >
                <Icon className="size-4" aria-hidden /> {label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => void signOut()}
              className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-[0.95rem] font-medium text-muted hover:bg-white hover:text-ink lg:mt-4"
            >
              <LogOut className="size-4" aria-hidden /> Log out
            </button>
          </nav>
        </aside>
        <div className="min-w-0">
          <Suspense fallback={<LoadingState variant="inline" />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
