import { brand } from './brand'

export interface NavItem {
  label: string
  to: string
}

export const routes = {
  home: '/',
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
    { label: 'Stay', to: routes.property() },
    { label: 'Events', to: routes.events },
    { label: 'About', to: routes.about },
    { label: 'Contact', to: routes.contact },
  ] satisfies NavItem[],
  footerNav: {
    explore: [
      { label: brand.propertyName, to: routes.property() },
      { label: 'Rooms & dorms', to: routes.rooms() },
      { label: 'Events', to: routes.events },
      { label: 'Book a stay', to: routes.bookingSearch },
    ],
    company: [
      { label: 'About', to: routes.about },
      { label: 'Contact', to: routes.contact },
      { label: 'My account', to: routes.account },
    ],
    policies: [
      { label: 'Privacy Policy', to: routes.privacy },
      { label: 'Terms & Conditions', to: routes.terms },
      { label: 'Cancellation & Refunds', to: routes.cancellation },
    ],
  },
  defaultSeo: {
    title: `${brand.name} | ${brand.tagline}`,
    description:
      'A social hostel in Coimbatore. Book dorm beds and private rooms, join community events, and meet other travellers.',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&h=630&fit=crop&q=75',
  },
} as const
