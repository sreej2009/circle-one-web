/**
 * Events service.
 *
 * ── BACKEND INTEGRATION POINT ──────────────────────────────────────────
 *   GET  /events?when=upcoming|past&category=&from=&to=   → CircleEvent[]
 *   GET  /events/:id                                       → CircleEvent
 *   POST /events/:id/registrations { seats }               → EventRegistration
 *   GET  /me/event-registrations                           → EventRegistration[]
 *   POST /me/event-registrations/:id/cancel                → EventRegistration
 * Paid events would create a payment order via paymentService.
 * ───────────────────────────────────────────────────────────────────────
 */
import { env } from '@/config/env'
import { events } from '@/data/events'
import type { CircleEvent, EventCategory, EventRegistration } from '@/types'
import { api, ApiError } from './http'
import { latency, mockStore, randomId } from './mock/store'

export interface EventQuery {
  when: 'upcoming' | 'past'
  category?: EventCategory
  /** ISO datetime bounds (inclusive). */
  from?: string
  to?: string
  limit?: number
}

export interface EventService {
  listEvents(query: EventQuery): Promise<CircleEvent[]>
  getEvent(id: string): Promise<CircleEvent | null>
  register(eventId: string, seats: number): Promise<EventRegistration>
  listMyRegistrations(): Promise<EventRegistration[]>
  cancelRegistration(registrationId: string): Promise<EventRegistration>
}

const regs = () => mockStore.get<EventRegistration[]>('registrations', [])
const userId = () => mockStore.get<string | null>('session', null)

const mockEventService: EventService = {
  async listEvents({ when, category, from, to, limit }) {
    await latency(300)
    const now = new Date().toISOString()
    const list = events
      .filter((e) => (when === 'upcoming' ? e.endsAt >= now : e.endsAt < now))
      .filter((e) => !category || e.category === category)
      .filter((e) => !from || e.startsAt >= from)
      .filter((e) => !to || e.startsAt <= to)
      .sort((a, b) => (when === 'upcoming' ? a.startsAt.localeCompare(b.startsAt) : b.startsAt.localeCompare(a.startsAt)))
    return limit ? list.slice(0, limit) : list
  },
  async getEvent(id) {
    await latency(200)
    return events.find((e) => e.id === id) ?? null
  },
  async register(eventId, seats) {
    await latency(700)
    const uid = userId()
    if (!uid) throw new ApiError('Please verify your phone number to register.', 401, 'unauthenticated')
    const existing = regs().find((r) => r.eventId === eventId && r.userId === uid && r.status === 'registered')
    if (existing) return existing
    const reg: EventRegistration = { id: randomId('reg'), eventId, userId: uid, seats, status: 'registered', createdAt: new Date().toISOString() }
    mockStore.set('registrations', [reg, ...regs()])
    return reg
  },
  async listMyRegistrations() {
    await latency(250)
    const uid = userId()
    return regs().filter((r) => r.userId === uid)
  },
  async cancelRegistration(id) {
    await latency(500)
    const all = regs()
    const reg = all.find((r) => r.id === id && r.userId === userId())
    if (!reg) throw new ApiError('Registration not found', 404)
    const updated: EventRegistration = { ...reg, status: 'cancelled' }
    mockStore.set('registrations', all.map((r) => (r.id === id ? updated : r)))
    return updated
  },
}

const httpEventService: EventService = {
  listEvents: (q) => api<CircleEvent[]>('/events', { query: { ...q } }),
  getEvent: (id) =>
    api<CircleEvent>(`/events/${id}`).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return null
      throw e
    }),
  register: (eventId, seats) => api<EventRegistration>(`/events/${eventId}/registrations`, { method: 'POST', body: { seats } }),
  listMyRegistrations: () => api<EventRegistration[]>('/me/event-registrations'),
  cancelRegistration: (id) => api<EventRegistration>(`/me/event-registrations/${id}/cancel`, { method: 'POST' }),
}

export const eventService: EventService = env.useMocks ? mockEventService : httpEventService

