/**
 * Booking service.
 *
 * ── BACKEND INTEGRATION POINT ──────────────────────────────────────────
 *   POST /bookings/quote   { search, roomId, units }       → PriceQuote (authoritative)
 *   POST /bookings         CreateBookingInput              → Booking (status "pending", inventory held)
 *   GET  /me/bookings                                       → Booking[]
 *   GET  /me/bookings/:id                                   → Booking
 *   POST /me/bookings/:id/cancel                            → Booking
 * The backend creates/holds the reservation in eZee and confirms it once
 * the payment gateway webhook arrives (see paymentService).
 * ───────────────────────────────────────────────────────────────────────
 */
import { env } from '@/config/env'
import { rooms } from '@/data/rooms'
import { brand } from '@/config/brand'
import { nightsBetween, todayISO } from '@/lib/dates'
import { estimateQuote } from '@/lib/pricing'
import type { Booking, CreateBookingInput, PriceQuote, StaySearch, User } from '@/types'
import { api, ApiError } from './http'
import { bookingReference, latency, mockStore } from './mock/store'
import { propertyService } from './propertyService'

export interface BookingService {
  getQuote(input: { search: StaySearch; roomId: string; units: number }): Promise<PriceQuote>
  createBooking(input: CreateBookingInput): Promise<Booking>
  listMyBookings(): Promise<Booking[]>
  getBooking(id: string): Promise<Booking | null>
  cancelBooking(id: string): Promise<Booking>
}

const currentUserId = () => mockStore.get<string | null>('session', null)

function readBookings(): Booking[] {
  return mockStore.get<Booking[]>('bookings', [])
}

function saveBooking(b: Booking) {
  const all = readBookings().filter((x) => x.id !== b.id)
  mockStore.set('bookings', [b, ...all])
}

/** Marks past confirmed stays as completed, like the backend's nightly job would. */
function withDerivedStatus(b: Booking): Booking {
  return b.status === 'confirmed' && b.checkOut < todayISO() ? { ...b, status: 'completed' } : b
}

const mockBookingService: BookingService = {
  async getQuote({ search, roomId, units }) {
    const availability = await propertyService.getAvailability(search)
    const match = availability.find((a) => a.room.id === roomId)
    if (!match) throw new ApiError('Room not found', 404)
    return { ...estimateQuote(match.room, nightsBetween(search.checkIn, search.checkOut), units, match.nightlyRate), isFinal: true }
  },

  async createBooking(input) {
    const userId = currentUserId()
    if (!userId) throw new ApiError('Please verify your phone number first.', 401, 'unauthenticated')
    const room = rooms.find((r) => r.id === input.roomId)
    if (!room) throw new ApiError('Room not found', 404)
    const quote = await mockBookingService.getQuote({ search: input.search, roomId: input.roomId, units: input.units })
    await latency(400)
    const ref = bookingReference()
    const booking: Booking = {
      id: ref,
      reference: ref,
      userId,
      propertySlug: input.search.location,
      propertyName: brand.propertyName,
      roomId: room.id,
      roomName: room.name,
      roomImage: room.images[0],
      bookingUnit: room.bookingUnit,
      checkIn: input.search.checkIn,
      checkOut: input.search.checkOut,
      nights: quote.nights,
      units: input.units,
      guests: input.search.guests,
      primaryGuest: input.primaryGuest,
      additionalGuests: input.additionalGuests,
      status: 'pending',
      quote,
      createdAt: new Date().toISOString(),
    }
    saveBooking(booking)

    // Keep the mock profile in sync with what the guest just entered.
    const users = mockStore.get<Record<string, User>>('users', {})
    if (users[userId]) {
      const g = input.primaryGuest
      users[userId] = { ...users[userId], name: g.fullName, email: g.email, dob: g.dob, gender: g.gender, nationality: g.nationality }
      mockStore.set('users', users)
    }
    return booking
  },

  async listMyBookings() {
    await latency(350)
    const userId = currentUserId()
    return readBookings()
      .filter((b) => b.userId === userId)
      .map(withDerivedStatus)
      .sort((a, b) => b.checkIn.localeCompare(a.checkIn))
  },

  async getBooking(id) {
    await latency(250)
    const userId = currentUserId()
    const b = readBookings().find((x) => x.id === id && x.userId === userId)
    return b ? withDerivedStatus(b) : null
  },

  async cancelBooking(id) {
    await latency(600)
    const b = readBookings().find((x) => x.id === id && x.userId === currentUserId())
    if (!b) throw new ApiError('Booking not found', 404)
    const cancelled: Booking = { ...b, status: 'cancelled' }
    saveBooking(cancelled)
    return cancelled
  },
}

const httpBookingService: BookingService = {
  getQuote: (input) => api<PriceQuote>('/bookings/quote', { method: 'POST', body: input }),
  createBooking: (input) => api<Booking>('/bookings', { method: 'POST', body: input }),
  listMyBookings: () => api<Booking[]>('/me/bookings'),
  getBooking: (id) =>
    api<Booking>(`/me/bookings/${id}`).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null
      throw e
    }),
  cancelBooking: (id) => api<Booking>(`/me/bookings/${id}/cancel`, { method: 'POST' }),
}

export const bookingService: BookingService = env.useMocks ? mockBookingService : httpBookingService

/** Used by the mock payment service to confirm a booking after "payment". */
export function _mockConfirmBooking(bookingId: string, payment: NonNullable<Booking['payment']>): Booking {
  const b = readBookings().find((x) => x.id === bookingId)
  if (!b) throw new ApiError('Booking not found', 404)
  const confirmed: Booking = { ...b, status: 'confirmed', payment }
  saveBooking(confirmed)
  return confirmed
}
