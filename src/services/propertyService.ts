/**
 * Property, room and availability service.
 *
 * ── eZee INTEGRATION POINT ─────────────────────────────────────────────
 * The frontend never talks to eZee. In production:
 *
 *   Frontend ──► Circle One Backend ──► eZee (Absolute PMS / Booking Engine)
 *
 * The backend fetches live inventory & rates from eZee, applies Circle One
 * pricing rules, caches results, and exposes the endpoints used by
 * `httpPropertyService` below. eZee credentials stay server-side.
 * ───────────────────────────────────────────────────────────────────────
 */
import { env } from '@/config/env'
import { destinations, properties } from '@/data/property'
import { rooms } from '@/data/rooms'
import { nightsBetween } from '@/lib/dates'
import { unitsForGuests } from '@/lib/pricing'
import type { Destination, Property, Room, RoomAvailability, StaySearch } from '@/types'
import { api } from './http'
import { latency } from './mock/store'

export interface PropertyService {
  listDestinations(): Promise<Destination[]>
  getProperty(slug: string): Promise<Property | null>
  listRooms(propertySlug: string): Promise<Room[]>
  getRoom(propertySlug: string, roomId: string): Promise<Room | null>
  /** Live availability + rate for each room type for the given stay. */
  getAvailability(search: StaySearch): Promise<RoomAvailability[]>
}

/** Mock availability: deterministic per date so results don't jump around. */
function mockAvailableUnits(room: Room, search: StaySearch): number {
  const seed = [...`${room.id}${search.checkIn}${search.checkOut}`].reduce((a, c) => a + c.charCodeAt(0), 0)
  const swing = seed % 3 // 0..2 units fewer on some dates
  return Math.max(0, room.availableBeds - swing)
}

/** Mock rate rules: Fri/Sat nights carry a small weekend premium. */
function mockNightlyRate(room: Room, search: StaySearch): number {
  const start = new Date(`${search.checkIn}T00:00:00`)
  const nights = nightsBetween(search.checkIn, search.checkOut)
  let total = 0
  for (let i = 0; i < nights; i++) {
    const d = new Date(start)
    d.setDate(d.getDate() + i)
    const weekend = d.getDay() === 5 || d.getDay() === 6
    total += weekend ? Math.round(room.price.amount * 1.1) : room.price.amount
  }
  return nights > 0 ? Math.round(total / nights) : room.price.amount
}

export function buildAvailability(room: Room, search: StaySearch, availableUnits: number, nightlyRate: number): RoomAvailability {
  const suggestedUnits = unitsForGuests(room, search.guests)
  const maxGuests = Math.min(availableUnits, room.maxUnitsPerBooking) * room.guestsPerUnit
  let note: string | undefined
  if (availableUnits === 0) note = 'Sold out for these dates'
  else if (search.guests > maxGuests)
    note = room.bookingUnit === 'room' ? `Fits up to ${room.guestsPerUnit * room.maxUnitsPerBooking} guests` : `Only ${availableUnits} beds left for these dates`
  else if (room.gender === 'female') note = 'Female guests only'
  return {
    room,
    availableUnits,
    nightlyRate,
    suggestedUnits: Math.min(suggestedUnits, room.maxUnitsPerBooking),
    bookable: availableUnits > 0 && search.guests <= maxGuests,
    note,
  }
}

const mockPropertyService: PropertyService = {
  async listDestinations() {
    return destinations
  },
  async getProperty(slug) {
    await latency(150)
    return properties.find((p) => p.slug === slug) ?? null
  },
  async listRooms(propertySlug) {
    await latency(200)
    return rooms.filter((r) => r.propertySlug === propertySlug)
  },
  async getRoom(propertySlug, roomId) {
    await latency(150)
    return rooms.find((r) => r.propertySlug === propertySlug && r.id === roomId) ?? null
  },
  async getAvailability(search) {
    await latency(650)
    return rooms
      .filter((r) => r.propertySlug === search.location)
      .map((room) => buildAvailability(room, search, mockAvailableUnits(room, search), mockNightlyRate(room, search)))
  },
}

/** Expected backend contract. Endpoints are proposals — align with backend team. */
const httpPropertyService: PropertyService = {
  listDestinations: () => api<Destination[]>('/destinations'),
  getProperty: (slug) => api<Property>(`/properties/${slug}`),
  listRooms: (slug) => api<Room[]>(`/properties/${slug}/rooms`),
  getRoom: (slug, roomId) => api<Room>(`/properties/${slug}/rooms/${roomId}`),
  getAvailability: (s) =>
    api<RoomAvailability[]>(`/properties/${s.location}/availability`, {
      query: { checkIn: s.checkIn, checkOut: s.checkOut, guests: s.guests },
    }),
}

export const propertyService: PropertyService = env.useMocks ? mockPropertyService : httpPropertyService

/** Synchronous helpers for static UI (nav, search widget) that must not wait on the network. */
export const isDestinationActive = (slug: string) => destinations.some((d) => d.slug === slug && d.status === 'active')
export const staticDestinations = destinations
