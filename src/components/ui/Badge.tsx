import type { ReactNode } from 'react'
import { cn } from '@/lib/format'
import type { BookingStatus, RegistrationStatus } from '@/types'

export type BadgeTone = 'neutral' | 'accent' | 'dark' | 'success' | 'warning' | 'danger' | 'light' | 'outline'

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-sand text-ink',
  accent: 'bg-accent text-ink',
  dark: 'bg-ink text-white',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  light: 'bg-white/90 text-ink backdrop-blur-sm',
  outline: 'border border-line text-muted',
}

export function Badge({ tone = 'neutral', className, children, icon }: { tone?: BadgeTone; className?: string; children: ReactNode; icon?: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs leading-none font-semibold whitespace-nowrap', tones[tone], className)}>
      {icon}
      {children}
    </span>
  )
}

const statusTone: Record<BookingStatus | RegistrationStatus, BadgeTone> = {
  confirmed: 'success',
  registered: 'success',
  pending: 'warning',
  cancelled: 'danger',
  completed: 'neutral',
  attended: 'neutral',
}

const statusLabel: Record<BookingStatus | RegistrationStatus, string> = {
  confirmed: 'Confirmed',
  registered: 'Registered',
  pending: 'Payment pending',
  cancelled: 'Cancelled',
  completed: 'Completed',
  attended: 'Attended',
}

export function StatusBadge({ status }: { status: BookingStatus | RegistrationStatus }) {
  return (
    <Badge tone={statusTone[status]}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {statusLabel[status]}
    </Badge>
  )
}
