import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AdditionalGuest, Booking, GuestDetails, StaySearch } from '@/types'
import { site } from '@/config/site'

/**
 * Booking draft held across the multi-step flow. Persisted to sessionStorage
 * so a refresh mid-flow doesn't lose progress. Holds *selections only* —
 * prices are always re-fetched from bookingService.
 */
export interface BookingDraft {
  search: StaySearch
  roomId: string | null
  units: number
  primaryGuest: GuestDetails | null
  additionalGuests: AdditionalGuest[]
  /** Phone number that completed OTP for this draft. */
  verifiedPhone: string | null
  /** Pending booking created right before payment. */
  pendingBookingId: string | null
  confirmed: Booking | null
}

const emptyDraft = (): BookingDraft => ({
  search: { location: site.primaryPropertySlug, checkIn: '', checkOut: '', guests: 1 },
  roomId: null,
  units: 1,
  primaryGuest: null,
  additionalGuests: [],
  verifiedPhone: null,
  pendingBookingId: null,
  confirmed: null,
})

const KEY = 'c1.bookingDraft'

function load(): BookingDraft {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? { ...emptyDraft(), ...JSON.parse(raw) } : emptyDraft()
  } catch {
    return emptyDraft()
  }
}

interface BookingContextValue {
  draft: BookingDraft
  setSearch: (search: StaySearch) => void
  selectRoom: (roomId: string, units: number, search?: StaySearch) => void
  setGuests: (primary: GuestDetails, additional: AdditionalGuest[]) => void
  markVerified: (phone: string) => void
  setPendingBooking: (id: string | null) => void
  complete: (booking: Booking) => void
  reset: () => void
}

const BookingContext = createContext<BookingContextValue | null>(null)

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BookingDraft>(load)

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(draft))
    } catch {
      /* storage unavailable — keep in memory */
    }
  }, [draft])

  const setSearch = useCallback((search: StaySearch) => {
    setDraft((d) => {
      const changed = JSON.stringify(d.search) !== JSON.stringify(search)
      return changed ? { ...d, search, pendingBookingId: null, confirmed: null } : d
    })
  }, [])

  const selectRoom = useCallback((roomId: string, units: number, search?: StaySearch) => {
    setDraft((d) => ({ ...d, search: search ?? d.search, roomId, units, pendingBookingId: null, confirmed: null }))
  }, [])

  const setGuests = useCallback((primaryGuest: GuestDetails, additionalGuests: AdditionalGuest[]) => {
    setDraft((d) => ({ ...d, primaryGuest, additionalGuests, pendingBookingId: null }))
  }, [])

  const markVerified = useCallback((phone: string) => setDraft((d) => ({ ...d, verifiedPhone: phone })), [])
  const setPendingBooking = useCallback((id: string | null) => setDraft((d) => ({ ...d, pendingBookingId: id })), [])
  const complete = useCallback((booking: Booking) => setDraft((d) => ({ ...emptyDraft(), search: d.search, verifiedPhone: d.verifiedPhone, confirmed: booking })), [])
  const reset = useCallback(() => setDraft(emptyDraft()), [])

  const value = useMemo(
    () => ({ draft, setSearch, selectRoom, setGuests, markVerified, setPendingBooking, complete, reset }),
    [draft, setSearch, selectRoom, setGuests, markVerified, setPendingBooking, complete, reset],
  )
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking must be used inside <BookingProvider>')
  return ctx
}
