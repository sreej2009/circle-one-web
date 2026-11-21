import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/format'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg'
  tone?: 'white' | 'sand' | 'dark'
  bordered?: boolean
  children: ReactNode
}

const pad = { none: '', sm: 'p-4', md: 'p-5 sm:p-6', lg: 'p-6 sm:p-8' }
const toneCls = { white: 'bg-white', sand: 'bg-sand', dark: 'bg-ink text-white on-dark' }

export function Card({ padding = 'md', tone = 'white', bordered = true, className, children, ...rest }: CardProps) {
  return (
    <div className={cn('rounded-2xl', pad[padding], toneCls[tone], bordered && tone === 'white' && 'border border-line', className)} {...rest}>
      {children}
    </div>
  )
}
