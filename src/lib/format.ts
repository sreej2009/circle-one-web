import { bookingConfig } from '@/config/booking'

const inr = new Intl.NumberFormat(bookingConfig.locale, {
  style: 'currency',
  currency: bookingConfig.currency,
  maximumFractionDigits: 0,
})

export const formatPrice = (amount: number) => inr.format(Math.round(amount))

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** "+91 98765 43210" from any 10-digit Indian mobile input. */
export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(-10)
  if (digits.length !== 10) return raw
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
}

export function maskPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(-10)
  if (digits.length !== 10) return raw
  return `+91 ${digits.slice(0, 2)}XXX XX${digits.slice(7)}`
}

export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ')

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
