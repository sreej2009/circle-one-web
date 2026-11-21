import { useBooking } from '@/context/BookingContext'
import { useAsync } from '@/hooks/useAsync'
import { hasErrors, validateSearch } from '@/lib/validation'
import { bookingService } from '@/services/bookingService'
import { isDestinationActive, propertyService } from '@/services/propertyService'

/**
 * Loads the selected room and an authoritative quote for the current draft.
 * `ready` is false when the draft is missing a room or valid dates, so pages
 * can redirect back to search.
 */
export function useCheckout() {
  const booking = useBooking()
  const { draft } = booking
  const ready = !!draft.roomId && !hasErrors(validateSearch(draft.search, isDestinationActive))

  const { data, loading, error, reload } = useAsync(async () => {
    if (!ready || !draft.roomId) return null
    const [room, quote] = await Promise.all([
      propertyService.getRoom(draft.search.location, draft.roomId),
      bookingService.getQuote({ search: draft.search, roomId: draft.roomId, units: draft.units }),
    ])
    return room ? { room, quote } : null
  }, [ready, draft.roomId, draft.units, draft.search.checkIn, draft.search.checkOut, draft.search.location, draft.search.guests])

  return { ...booking, ready, room: data?.room ?? null, quote: data?.quote, loading, error, reload }
}
