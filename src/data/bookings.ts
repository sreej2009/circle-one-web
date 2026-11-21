/**
 * SAMPLE BOOKINGS seeded into a new mock account so the account area can be
 * demoed with every status. Never used when real services are enabled.
 */
import { isoDaysFromNow, daysFromNow } from '@/lib/dates'
import { estimateQuote } from '@/lib/pricing'
import type { Booking, EventRegistration, GuestDetails } from '@/types'
import { rooms } from './rooms'
import { brand } from '@/config/brand'

function sample(
  id: string,
  roomIndex: number,
  inDays: number,
  nights: number,
  units: number,
  status: Booking['status'],
  primaryGuest: GuestDetails,
  userId: string,
): Booking {
  const room = rooms[roomIndex]
  const checkIn = isoDaysFromNow(inDays)
  const quote = { ...estimateQuote(room, nights, units), isFinal: true }
  return {
    id,
    reference: id,
    userId,
    propertySlug: room.propertySlug,
    propertyName: brand.propertyName,
    roomId: room.id,
    roomName: room.name,
    roomImage: room.images[0],
    bookingUnit: room.bookingUnit,
    checkIn,
    checkOut: isoDaysFromNow(inDays + nights),
    nights,
    units,
    guests: room.bookingUnit === 'bed' ? units : 2,
    primaryGuest,
    additionalGuests: [],
    status,
    quote,
    payment: status === 'pending' ? undefined : { method: 'upi', paymentId: `pay_mock_${id.slice(-4)}`, paidAt: daysFromNow(inDays - 20) },
    createdAt: daysFromNow(Math.min(inDays - 20, -1)),
    isSample: true,
  }
}

export function sampleBookingsFor(userId: string, guest: GuestDetails): Booking[] {
  return [
    sample('C1CBE-7K3M9P', 0, 18, 3, 1, 'confirmed', guest, userId),
    sample('C1CBE-4H8Q2T', 3, 40, 2, 1, 'pending', guest, userId),
    sample('C1CBE-2B6W1R', 1, -34, 4, 2, 'completed', guest, userId),
    sample('C1CBE-9N5X3L', 2, -10, 2, 1, 'cancelled', guest, userId),
  ]
}

export function sampleRegistrationsFor(userId: string): EventRegistration[] {
  return [
    { id: 'reg_sample_1', eventId: 'board-game-night', userId, seats: 1, status: 'registered', createdAt: daysFromNow(-1) },
    { id: 'reg_sample_2', eventId: 'launch-party', userId, seats: 2, status: 'attended', createdAt: daysFromNow(-20) },
  ]
}
