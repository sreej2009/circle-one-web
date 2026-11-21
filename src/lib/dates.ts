import type { ISODate } from '@/types'
import { bookingConfig } from '@/config/booking'

const pad = (n: number) => String(n).padStart(2, '0')

export function toISODate(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Parses YYYY-MM-DD as a *local* date (avoids UTC off-by-one). */
export function parseISODate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) || toISODate(d) !== value ? null : d
}

export function isValidISODate(value: string | null | undefined): value is ISODate {
  return !!value && parseISODate(value) !== null
}

export function todayISO(): ISODate {
  return toISODate(new Date())
}

export function addDays(date: ISODate, days: number): ISODate {
  const d = parseISODate(date) ?? new Date()
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export function nightsBetween(checkIn: ISODate, checkOut: ISODate): number {
  const a = parseISODate(checkIn)
  const b = parseISODate(checkOut)
  if (!a || !b) return 0
  return Math.round((b.getTime() - a.getTime()) / 86_400_000)
}

export const compareISO = (a: ISODate, b: ISODate) => (a < b ? -1 : a > b ? 1 : 0)

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(bookingConfig.locale, opts)
const shortFmt = fmt({ day: 'numeric', month: 'short' })
const longFmt = fmt({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const dayFmt = fmt({ weekday: 'short', day: 'numeric', month: 'short' })
const timeFmt = fmt({ hour: 'numeric', minute: '2-digit', hour12: true })
const monthFmt = fmt({ month: 'long', year: 'numeric' })

export function formatShort(date: ISODate): string {
  const d = parseISODate(date)
  return d ? shortFmt.format(d) : ''
}

export function formatLong(date: ISODate): string {
  const d = parseISODate(date)
  return d ? longFmt.format(d) : ''
}

export function formatDay(date: ISODate): string {
  const d = parseISODate(date)
  return d ? dayFmt.format(d) : ''
}

export function formatRange(checkIn: ISODate, checkOut: ISODate): string {
  if (!checkIn || !checkOut) return ''
  return `${formatShort(checkIn)} – ${formatShort(checkOut)}`
}

export function formatMonth(d: Date): string {
  return monthFmt.format(d)
}

export function formatTime(iso: string): string {
  return timeFmt.format(new Date(iso))
}

export function formatEventDate(iso: string): string {
  return dayFmt.format(new Date(iso))
}

export function ageOn(dob: ISODate, on: Date = new Date()): number {
  const d = parseISODate(dob)
  if (!d) return 0
  let age = on.getFullYear() - d.getFullYear()
  const m = on.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && on.getDate() < d.getDate())) age--
  return age
}

/** Local date+time helper for mock data that should stay "upcoming". */
export function daysFromNow(days: number, time = '18:00'): string {
  const [h, m] = time.split(':').map(Number)
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

export function isoDaysFromNow(days: number): ISODate {
  return addDays(todayISO(), days)
}
