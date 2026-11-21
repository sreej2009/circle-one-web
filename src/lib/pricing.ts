import { bookingConfig } from '@/config/booking'
import type { BookingUnit, PriceQuote, Room } from '@/types'
import { plural } from './format'

export const unitLabel = (unit: BookingUnit, n = 1) => (unit === 'bed' ? plural(n, 'bed') : plural(n, 'room'))
export const perUnitLabel = (unit: BookingUnit) => (unit === 'bed' ? 'per bed / night' : 'per room / night')

/**
 * Client-side *estimate* used to keep the UI responsive.
 * The backend quote (bookingService.getQuote) replaces this before payment.
 */
export function estimateQuote(room: Pick<Room, 'price' | 'bookingUnit'>, nights: number, units: number, nightlyRate = room.price.amount): PriceQuote {
  const subtotal = nightlyRate * nights * units
  const taxes = Math.round(subtotal * bookingConfig.taxRate)
  return {
    currency: 'INR',
    nightlyRate,
    nights,
    units,
    unitLabel: unitLabel(room.bookingUnit, units),
    subtotal,
    taxRate: bookingConfig.taxRate,
    taxLabel: bookingConfig.taxLabel,
    taxes,
    discount: 0,
    total: subtotal + taxes,
    isFinal: false,
  }
}

/** Units needed for a guest count (1 guest per bed; private rooms fit `guestsPerUnit`). */
export function unitsForGuests(room: Pick<Room, 'guestsPerUnit'>, guests: number): number {
  return Math.max(1, Math.ceil(guests / room.guestsPerUnit))
}
