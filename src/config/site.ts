import { brand } from './brand'

export interface NavItem {
  label: string
  to: string
}

export const routes = {
  home: '/',
  locations: '/stay',
  property: (slug = 'coimbatore') => `/stay/${slug}`,
  rooms: (slug = 'coimbatore') => `/stay/${slug}/rooms`,
  room: (roomId: string, slug = 'coimbatore') => `/stay/${slug}/rooms/${roomId}`,
  events: '/events',
  event: (eventId: string) => `/events/${eventId}`,
  bookingSearch: '/booking/search',
  bookingDetails: '/booking/guest-details',
  bookingVerify: '/booking/verify',
  bookingPayment: '/booking/payment',
  bookingSuccess: '/booking/success',
  login: '/login',
  account: '/account',
  accountBookings: '/account/bookings',
  accountBooking: (id: string) => `/account/bookings/${id}`,
  accountEvents: '/account/events',
  about: '/about',
  contact: '/contact',
  privacy: '/privacy-policy',
  terms: '/terms',
  cancellation: '/cancellation-policy',
} as const

export const site = {
  /** Slug of the property featured on the homepage and in the main nav. */
  primaryPropertySlug: 'coimbatore',
  mainNav: [
    { label: 'Locations', to: routes.locations },
    { label: 'Events', to: routes.events },
    { label: 'About', to: routes.about },
    { label: 'Contact', to: routes.contact },
  ] satisfies NavItem[],
  footerPolicies: [
    { label: 'Privacy', to: routes.privacy },
    { label: 'Terms', to: routes.terms },
    { label: 'Cancellation', to: routes.cancellation },
  ] satisfies NavItem[],
  defaultSeo: {
    title: `${brand.name} | ${brand.tagline}`,
    description:
      'A social hostel in Coimbatore. Book dorm beds and private rooms, join community events, and meet other travellers.',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&h=630&fit=crop&q=75',
  },
} as const
