/**
 * Domain types shared by mock data, services and UI.
 * These mirror the shape the Circle One backend API is expected to return,
 * so swapping mock services for HTTP services does not touch components.
 */

export type ISODate = string // YYYY-MM-DD (property-local date)
export type ISODateTime = string // full ISO 8601 timestamp

export interface ImageAsset {
  /** Base image URL. Imgix/Unsplash URLs get responsive variants automatically. */
  src: string
  alt: string
}

/* ------------------------------ Amenities ------------------------------ */

export type AmenityId =
  | 'wifi'
  | 'lockers'
  | 'reading-lights'
  | 'attached-washroom'
  | 'air-conditioning'
  | 'common-areas'
  | 'community-spaces'
  | 'charging-points'
  | 'linen'
  | 'hot-water'
  | 'housekeeping'
  | 'cctv'
  | 'work-desk'
  | 'kitchen'
  | 'fan'
  | 'privacy-curtains'
  | 'laundry'
  | 'female-only'

export interface Amenity {
  id: AmenityId
  label: string
  description: string
  /** Key into the icon map in components/ui/AmenityItem. Keeps data free of React. */
  icon: string
}

/* ------------------------------ Property ------------------------------ */

export type PropertyStatus = 'active' | 'coming-soon'

export interface Destination {
  slug: string
  city: string
  state: string
  status: PropertyStatus
  /** Region or neighbourhood line shown under the name. */
  area: string
  blurb: string
  image: ImageAsset
  /** Required for Creative Commons photos; shown on the locations page. */
  imageCredit?: { author: string; source: string; license: string; licenseUrl: string }
  /** Approximate road distance from the Coimbatore house. */
  roadKm?: number
}

export interface FAQ {
  question: string
  answer: string
}

export interface Property {
  id: string
  slug: string
  name: string
  city: string
  state: string
  country: string
  status: PropertyStatus
  headline: string
  shortDescription: string
  description: string[]
  address: { line1: string; area: string; city: string; state: string; pincode: string }
  geo: { lat: number; lng: number }
  contact: { phone: string; email: string; whatsapp: string }
  checkInTime: string
  checkOutTime: string
  images: ImageAsset[]
  amenities: AmenityId[]
  highlights: { title: string; text: string }[]
  houseRules: string[]
  nearby: { name: string; distance: string; kind: 'transit' | 'food' | 'sight' | 'nature' }[]
  faqs: FAQ[]
}

/* -------------------------------- Rooms -------------------------------- */

export type RoomType = 'dorm' | 'private'
export type RoomGender = 'mixed' | 'female'
export type BookingUnit = 'bed' | 'room'

export interface Room {
  id: string
  propertySlug: string
  name: string
  type: RoomType
  /** Beds (dorm) or max guests (private room). */
  capacity: number
  gender: RoomGender
  ac: boolean
  tagline: string
  description: string
  highlights: string[]
  amenities: AmenityId[]
  images: ImageAsset[]
  price: { amount: number; currency: 'INR'; per: 'night' }
  /**
   * Bookable units currently free (beds for `bookingUnit: 'bed'`,
   * whole rooms for `bookingUnit: 'room'`). Live value comes from availability.
   */
  availableBeds: number
  bookingUnit: BookingUnit
  /** Max units one booking can hold. */
  maxUnitsPerBooking: number
  /** Guests allowed per unit (1 per bed; 2 for a private room). */
  guestsPerUnit: number
  bedType: string
  badge?: string
}

export interface RoomAvailability {
  room: Room
  availableUnits: number
  nightlyRate: number
  /** Units needed to fit the searched guest count. */
  suggestedUnits: number
  bookable: boolean
  note?: string
}

/* ------------------------------- Pricing ------------------------------- */

export interface PriceQuote {
  currency: 'INR'
  nightlyRate: number
  nights: number
  units: number
  unitLabel: string
  subtotal: number
  taxRate: number
  taxLabel: string
  taxes: number
  discount: number
  total: number
  /** False for client-side estimates; true when returned by the backend. */
  isFinal: boolean
}

/* ------------------------------- Booking ------------------------------- */

export type BookingStatus = 'confirmed' | 'pending' | 'cancelled' | 'completed'

export type Gender = 'female' | 'male' | 'non-binary' | 'prefer-not'

export interface GuestDetails {
  fullName: string
  mobile: string
  email: string
  dob: ISODate
  gender: Gender | ''
  nationality: string
}

/** Additional guests only need what's required for check-in records. */
export interface AdditionalGuest {
  fullName: string
  gender: Gender | ''
  nationality: string
}

export interface StaySearch {
  location: string
  checkIn: ISODate
  checkOut: ISODate
  guests: number
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking'

export interface Booking {
  id: string
  reference: string
  userId: string
  propertySlug: string
  propertyName: string
  roomId: string
  roomName: string
  roomImage: ImageAsset
  bookingUnit: BookingUnit
  checkIn: ISODate
  checkOut: ISODate
  nights: number
  units: number
  guests: number
  primaryGuest: GuestDetails
  additionalGuests: AdditionalGuest[]
  status: BookingStatus
  quote: PriceQuote
  payment?: { method: PaymentMethod; paymentId: string; paidAt: ISODateTime }
  createdAt: ISODateTime
  isSample?: boolean
}

export interface CreateBookingInput {
  search: StaySearch
  roomId: string
  units: number
  primaryGuest: GuestDetails
  additionalGuests: AdditionalGuest[]
}

/* -------------------------------- Users -------------------------------- */

export interface User {
  id: string
  phone: string
  name: string
  email: string
  dob: ISODate
  gender: Gender | ''
  nationality: string
  createdAt: ISODateTime
}

/* ------------------------------- Events -------------------------------- */

export type EventCategory = 'music' | 'community' | 'adventure' | 'workshop' | 'social'

export interface CircleEvent {
  id: string
  title: string
  category: EventCategory
  startsAt: ISODateTime
  endsAt: ISODateTime
  venue: { name: string; address: string; onProperty: boolean }
  image: ImageAsset
  summary: string
  description: string[]
  whatToExpect: string[]
  price: number // 0 = free
  capacity: number
  spotsLeft: number
  host: { name: string; role: string }
  goodToKnow: string[]
  openToPublic: boolean
}

export type RegistrationStatus = 'registered' | 'cancelled' | 'attended'

export interface EventRegistration {
  id: string
  eventId: string
  userId: string
  seats: number
  status: RegistrationStatus
  createdAt: ISODateTime
}
