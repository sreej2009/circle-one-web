import type { CircleEvent } from '@/types'
import { brand } from '@/config/brand'

const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const esc = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')

/** Downloads an .ics file so guests can add an event to any calendar app. */
export function downloadIcs(event: CircleEvent, url: string) {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${brand.name}//Events//EN`,
    'BEGIN:VEVENT',
    `UID:${event.id}@${brand.domain}`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(event.startsAt)}`,
    `DTEND:${stamp(event.endsAt)}`,
    `SUMMARY:${esc(`${event.title} · ${brand.name}`)}`,
    `DESCRIPTION:${esc(`${event.summary}\n${url}`)}`,
    `LOCATION:${esc(`${event.venue.name}, ${event.venue.address}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${event.id}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
