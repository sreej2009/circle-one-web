import type { ReactNode } from 'react'
import { cn } from '@/lib/format'

/**
 * Icon chip + small label + value, shared by the search-bar pickers so all
 * segments line up. Errors are signalled here (red label/chip); the message
 * itself is shown once, under the whole bar, by SearchBar.
 */
export function SearchSegment({
  icon,
  label,
  value,
  placeholder,
  invalid,
  meta,
}: {
  icon: ReactNode
  label: string
  value?: ReactNode
  placeholder: string
  invalid?: boolean
  meta?: ReactNode
}) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span className={cn('grid size-9 shrink-0 place-items-center rounded-full transition-colors md:max-lg:hidden', invalid ? 'bg-danger-soft text-danger' : 'bg-sand text-ink')} aria-hidden>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('flex items-center gap-2 text-[0.68rem] leading-none font-semibold tracking-[0.12em] uppercase', invalid ? 'text-danger' : 'text-muted')}>
          {label}
          {meta}
        </span>
        <span className={cn('mt-1 block truncate text-[0.95rem] leading-tight', value ? 'font-semibold text-ink' : 'font-medium text-muted')}>{value ?? placeholder}</span>
      </span>
    </span>
  )
}
