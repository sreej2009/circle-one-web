/**
 * Mock persistence for the demo build. Backed by localStorage with an
 * in-memory fallback (private mode / blocked storage). Deleted when the
 * real backend is connected — nothing outside /services imports this.
 */
const PREFIX = 'c1.mock.'
const memory = new Map<string, string>()

function read(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key)
  } catch {
    return memory.get(key) ?? null
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(PREFIX + key)
    else localStorage.setItem(PREFIX + key, value)
  } catch {
    if (value === null) memory.delete(key)
    else memory.set(key, value)
  }
}

export const mockStore = {
  get<T>(key: string, fallback: T): T {
    const raw = read(key)
    if (!raw) return fallback
    try {
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  },
  set<T>(key: string, value: T) {
    write(key, JSON.stringify(value))
  },
  remove(key: string) {
    write(key, null)
  },
}

/** Simulated network latency so loading states are visible in the demo. */
export const latency = (ms = 450) => new Promise<void>((r) => setTimeout(r, ms + Math.random() * 250))

export const randomId = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
export const bookingReference = () =>
  'C1CBE-' + Array.from({ length: 6 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('')
