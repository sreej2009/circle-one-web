import type { Room } from '@/types'

/** Short facts shown as chips: capacity · who · climate. */
export function roomFacts(room: Room) {
  return [
    room.type === 'dorm' ? `${room.capacity} beds` : `Sleeps ${room.capacity}`,
    room.gender === 'female' ? 'Women only' : room.type === 'dorm' ? 'Mixed' : 'Private',
    room.ac ? 'AC' : 'Non-AC',
  ]
}
