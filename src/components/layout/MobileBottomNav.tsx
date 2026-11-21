import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/format'
import { activeTab, isCheckoutPath, primaryNavItems } from '@/lib/navigation'
import { MobileMoreSheet } from './MobileMoreSheet'

const itemCls = 'relative flex h-full w-full flex-col items-center justify-center gap-1 px-1 transition-transform duration-150 active:scale-95'

function Indicator({ active }: { active: boolean }) {
  return <span aria-hidden className={cn('absolute top-0 h-[3px] w-8 rounded-b-full bg-accent transition-[opacity,transform] duration-200', active ? 'scale-x-100 opacity-100' : 'scale-x-50 opacity-0')} />
}

function Label({ active, children }: { active: boolean; children: string }) {
  return <span className={cn('text-[11px] leading-none whitespace-nowrap transition-colors', active ? 'font-semibold text-ink' : 'font-medium text-ink/60')}>{children}</span>
}

/**
 * App-style primary navigation for phones (hidden ≥ md, where the desktop
 * navbar takes over). The fourth tab follows the auth session:
 * Login when signed out, My Bookings when signed in. Hidden during checkout.
 */
export function MobileBottomNav() {
  const { pathname } = useLocation()
  const { user, status } = useAuth()
  const [moreOpen, setMoreOpen] = useState(false)

  if (isCheckoutPath(pathname)) return null

  const authenticated = !!user
  const current = activeTab(pathname, authenticated)
  const moreActive = moreOpen || current === 'more'

  return (
    <>
      <nav
        id="mobile-bottom-nav"
        aria-label="Primary"
        className="print-hidden fixed inset-x-0 bottom-0 z-[45] border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-12px_rgb(17_17_17/0.18)] md:hidden"
      >
        <ul className="mx-auto grid h-[var(--bottom-nav-bar)] max-w-lg grid-cols-5">
          {primaryNavItems(authenticated).map(({ id, label, to, icon: Icon }, i) => {
            const active = current === id
            // Avoid a Login → My Bookings flash while the session is restored.
            const pending = i === 3 && status === 'loading'
            return (
              <li key={id} className={cn(pending && 'invisible')}>
                <Link
                  to={to}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => active && window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className={itemCls}
                >
                  <Indicator active={active} />
                  <Icon className={cn('size-[22px] transition-colors', active ? 'text-accent' : 'text-ink/55')} strokeWidth={active ? 2.25 : 1.8} aria-hidden />
                  <Label active={active}>{label}</Label>
                </Link>
              </li>
            )
          })}
          <li>
            <button type="button" onClick={() => setMoreOpen(true)} aria-haspopup="dialog" aria-expanded={moreOpen} aria-current={current === 'more' ? 'page' : undefined} className={itemCls}>
              <Indicator active={moreActive} />
              <Menu className={cn('size-[22px] transition-colors', moreActive ? 'text-accent' : 'text-ink/55')} strokeWidth={moreActive ? 2.25 : 1.8} aria-hidden />
              <Label active={moreActive}>More</Label>
            </button>
          </li>
        </ul>
      </nav>
      <MobileMoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  )
}
