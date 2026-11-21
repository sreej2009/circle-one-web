import { sampleBookingsFor, sampleRegistrationsFor } from '@/data/bookings'
import type { Booking, EventRegistration, User } from '@/types'
import { mockStore } from './store'

/** Gives a brand-new mock account a realistic history for demos. */
export function seedSampleDataFor(user: User) {
  const guest = { fullName: user.name || 'Guest', mobile: user.phone, email: user.email, dob: user.dob, gender: user.gender, nationality: user.nationality }
  const bookings = mockStore.get<Booking[]>('bookings', [])
  mockStore.set('bookings', [...bookings, ...sampleBookingsFor(user.id, guest)])
  const regs = mockStore.get<EventRegistration[]>('registrations', [])
  mockStore.set('registrations', [...regs, ...sampleRegistrationsFor(user.id)])
}
