import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/format'

/* ----------------------------- SectionHeading ----------------------------- */

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  tone = 'dark',
  as: Tag = 'h2',
  className,
  id,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  align?: 'left' | 'center'
  tone?: 'dark' | 'light'
  as?: 'h1' | 'h2' | 'h3'
  className?: string
  id?: string
}) {
  return (
    <div className={cn('flex flex-col gap-5 md:flex-row md:items-end md:justify-between', align === 'center' && 'items-center text-center md:flex-col md:items-center', className)}>
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className={cn('mb-3', tone === 'light' ? 'eyebrow-light' : 'eyebrow')}>{eyebrow}</p>}
        <Tag id={id} className={cn('text-[2rem] leading-[1.05] font-semibold sm:text-4xl lg:text-[3.25rem]', tone === 'light' && 'text-white')}>
          {title}
        </Tag>
        {description && <p className={cn('mt-4 text-base leading-relaxed sm:text-lg', tone === 'light' ? 'text-white/75' : 'text-muted')}>{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/* ------------------------------- Breadcrumb ------------------------------- */

export function Breadcrumb({ items, tone = 'dark', className }: { items: { label: string; to?: string }[]; tone?: 'dark' | 'light'; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={cn('flex flex-wrap items-center gap-1 text-sm', tone === 'light' ? 'text-white/75' : 'text-muted')}>
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={item.label} className="flex items-center gap-1">
              {item.to && !last ? (
                <Link to={item.to} className={cn('rounded hover:underline', tone === 'light' ? 'hover:text-white' : 'hover:text-ink')}>
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className={cn(last && (tone === 'light' ? 'text-white' : 'text-ink'), 'font-medium')}>
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight className="size-3.5 opacity-60" aria-hidden />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
