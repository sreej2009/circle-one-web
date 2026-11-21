import { site } from '@/config/site'
import type { StaySearch } from '@/types'

/** Stay searches live in the URL so they are shareable and survive refresh. */
export function searchToParams(s: StaySearch): string {
  return new URLSearchParams({ location: s.location, checkIn: s.checkIn, checkOut: s.checkOut, guests: String(s.guests) }).toString()
}

export function paramsToSearch(params: URLSearchParams): StaySearch {
  return {
    location: params.get('location') || site.primaryPropertySlug,
    checkIn: params.get('checkIn') || '',
    checkOut: params.get('checkOut') || '',
    guests: Math.max(1, Number(params.get('guests')) || 1),
  }
}
