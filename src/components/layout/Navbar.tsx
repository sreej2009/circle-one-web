import { NavLink, useLocation } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { site, routes } from '@/config/site'
import { useAuth } from '@/context/AuthContext'
import { useScrolled } from '@/hooks/useUi'
import { cn } from '@/lib/format'
import { ButtonLink } from '@/components/ui/Button'
import { Logo } from './Logo'

/** Routes whose hero sits under a transparent navbar. */
const TRANSPARENT_ROUTES = ['/', '/events', '/about']

/** Top header. On phones it shows only the logo + Book Now; MobileBottomNav handles navigation. */
export function Navbar() {
  const { pathname } = useLocation()
  const scrolled = useScrolled(24)
  const { user } = useAuth()
  const overHero = TRANSPARENT_ROUTES.includes(pathname) && !scrolled
  const tone = overHero ? 'light' : 'dark'

  return (
    <>
      <a href="#main" className="sr-only z-[70] rounded-full bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <header
        className={cn(
          'print-hidden fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] transition-[background-color,border-color,backdrop-filter] duration-300',
          overHero ? 'on-dark border-b border-white/10 bg-transparent' : 'border-b border-line bg-white/92 backdrop-blur-md',
        )}
      >
        <div className="container-page flex h-full items-center justify-between gap-4">
          <Logo tone={tone} />

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {site.mainNav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'relative rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors',
                        overHero ? 'text-white/85 hover:text-white' : 'text-ink/75 hover:text-ink',
                        isActive && (overHero ? 'text-white' : 'text-ink'),
                        isActive && 'after:absolute after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-accent',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <NavLink
              to={user ? routes.account : routes.login}
              className={cn(
                'hidden items-center gap-2 rounded-full px-3 py-2 text-[0.95rem] font-medium transition-colors md:inline-flex',
                overHero ? 'text-white/85 hover:text-white' : 'text-ink/75 hover:text-ink',
              )}
            >
              <UserRound className="size-[18px]" aria-hidden />
              {user ? (user.name ? user.name.split(' ')[0] : 'Account') : 'Log in'}
            </NavLink>
            <ButtonLink to={routes.bookingSearch} size="sm" className="h-10 px-4 sm:px-5">
              Book Now
            </ButtonLink>
          </div>
        </div>
      </header>
    </>
  )
}
