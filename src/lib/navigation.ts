/**
 * Mobile navigation model shared by MobileBottomNav and MobileMoreSheet.
 * Active state is always *derived* from the current pathname + auth state;
 * nothing here is stored.
 */
import {
  BedDouble,
  CalendarCheck2,
  CalendarDays,
  CalendarHeart,
  House,
  Info,
  LogIn,
  Mail,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { brand } from '@/config/brand'
import { routes } from '@/config/site'

export type PrimaryTab = 'home' | 'stay' | 'events' | 'bookings' | 'login' | 'more'

export interface NavItem {
  id: PrimaryTab
  label: string
  to: string
  icon: LucideIcon
}

export interface SheetLink {
  label: string
  description?: string
  to: string
  icon?: LucideIcon
}

/** Focused checkout steps: the bottom nav is hidden here. Search stays browsable. */
const CHECKOUT_PATHS: string[] = [routes.bookingDetails, routes.bookingVerify, routes.bookingPayment, routes.bookingSuccess]
export const isCheckoutPath = (pathname: string) => CHECKOUT_PATHS.includes(pathname)

/** Four route tabs; the fourth swaps Login ⇄ My Bookings with the session. "More" is a sheet. */
export function primaryNavItems(authenticated: boolean): NavItem[] {
  return [
    { id: 'home', label: 'Home', to: routes.home, icon: House },
    { id: 'stay', label: 'Stay', to: routes.property(), icon: BedDouble },
    { id: 'events', label: 'Events', to: routes.events, icon: CalendarDays },
    authenticated
      ? { id: 'bookings', label: 'My Bookings', to: routes.accountBookings, icon: CalendarCheck2 }
      : { id: 'login', label: 'Login', to: routes.login, icon: UserRound },
  ]
}

export function moreSheetLinks(authenticated: boolean) {
  const account: SheetLink[] = authenticated
    ? [
        { label: 'My Profile', description: 'Manage your account', to: routes.account, icon: UserRound },
        { label: 'My Events', description: 'Your registered community events', to: routes.accountEvents, icon: CalendarHeart },
      ]
    : [{ label: 'Login', description: 'Sign in with your mobile number', to: routes.login, icon: LogIn }]
  const explore: SheetLink[] = [
    { label: 'About', description: `Learn about ${brand.name}`, to: routes.about, icon: Info },
    { label: 'Contact', description: 'Get in touch', to: routes.contact, icon: Mail },
  ]
  const policies: SheetLink[] = [
    { label: 'Privacy Policy', to: routes.privacy },
    { label: 'Terms & Conditions', to: routes.terms },
    { label: 'Cancellation & Refund', to: routes.cancellation },
  ]
  return { account, explore, policies }
}

/** Which bottom-nav tab represents the current page (null = none). */
export function activeTab(pathname: string, authenticated: boolean): PrimaryTab | null {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return 'home'
  if (path === '/stay' || path.startsWith('/stay/')) return 'stay'
  if (path === routes.events || path.startsWith(`${routes.events}/`)) return 'events'
  if (path === routes.accountBookings || path.startsWith(`${routes.accountBookings}/`)) return authenticated ? 'bookings' : null
  if (path === routes.login) return authenticated ? null : 'login'
  const { account, explore, policies } = moreSheetLinks(authenticated)
  if ([...account, ...explore, ...policies].some((l) => l.to === path)) return 'more'
  return null
}
