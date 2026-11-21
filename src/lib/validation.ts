import { bookingConfig } from '@/config/booking'
import type { AdditionalGuest, GuestDetails, Room, StaySearch } from '@/types'
import { ageOn, compareISO, isValidISODate, nightsBetween, todayISO } from './dates'

export type Errors<T> = Partial<Record<keyof T, string>>

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
/** Strips formatting and an optional +91 / 91 prefix. */
export const normalizeMobile = (v: string) => {
  const d = v.replace(/\D/g, '')
  return d.length === 12 && d.startsWith('91') ? d.slice(2) : d
}
/** Indian mobile: 10 digits starting 6–9. */
export const isIndianMobile = (v: string) => /^[6-9]\d{9}$/.test(normalizeMobile(v))

export function validateSearch(s: Partial<StaySearch>, isLocationActive: (slug: string) => boolean): Errors<StaySearch> {
  const e: Errors<StaySearch> = {}
  if (!s.location) e.location = 'Choose a destination'
  else if (!isLocationActive(s.location)) e.location = 'This destination is not open for bookings yet'

  if (!s.checkIn || !isValidISODate(s.checkIn)) e.checkIn = 'Add a check-in date'
  else if (compareISO(s.checkIn, todayISO()) < 0) e.checkIn = 'Check-in can’t be in the past'

  if (!s.checkOut || !isValidISODate(s.checkOut)) e.checkOut = 'Add a check-out date'
  else if (s.checkIn && isValidISODate(s.checkIn)) {
    const nights = nightsBetween(s.checkIn, s.checkOut)
    if (nights < bookingConfig.minNights) e.checkOut = 'Check-out must be after check-in'
    else if (nights > bookingConfig.maxNights) e.checkOut = `Online bookings are limited to ${bookingConfig.maxNights} nights`
  }

  const g = Number(s.guests)
  if (!Number.isInteger(g) || g < 1) e.guests = 'Add at least 1 guest'
  else if (g > bookingConfig.maxGuests) e.guests = `For groups over ${bookingConfig.maxGuests}, please contact us`
  return e
}

export function validatePrimaryGuest(g: GuestDetails, room?: Room): Errors<GuestDetails> {
  const e: Errors<GuestDetails> = {}
  if (g.fullName.trim().length < 2) e.fullName = 'Enter your full name as on your ID'
  if (!isIndianMobile(g.mobile)) e.mobile = 'Enter a valid 10-digit mobile number'
  if (!isEmail(g.email)) e.email = 'Enter a valid email address'
  if (!isValidISODate(g.dob)) e.dob = 'Enter your date of birth'
  else if (ageOn(g.dob) < bookingConfig.minGuestAge) e.dob = `Guests must be ${bookingConfig.minGuestAge} or older`
  if (!g.gender) e.gender = 'Select gender'
  else if (room?.gender === 'female' && g.gender !== 'female') e.gender = 'This dorm is for female guests only'
  if (!g.nationality) e.nationality = 'Select nationality'
  return e
}

export function validateAdditionalGuest(g: AdditionalGuest, room?: Room): Errors<AdditionalGuest> {
  const e: Errors<AdditionalGuest> = {}
  if (g.fullName.trim().length < 2) e.fullName = 'Enter full name'
  if (!g.gender) e.gender = 'Select gender'
  else if (room?.gender === 'female' && g.gender !== 'female') e.gender = 'Female guests only'
  if (!g.nationality) e.nationality = 'Select nationality'
  return e
}

export const hasErrors = (e: object) => Object.values(e).some(Boolean)
