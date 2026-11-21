import { Link } from 'react-router-dom'
import { brand } from '@/config/brand'
import { cn } from '@/lib/format'

/** The circle mark: an open ring with an accent dot — "one" in the circle. */
export function LogoMark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8 shrink-0', className)} aria-hidden>
      <circle cx="16" cy="16" r="10.5" fill="none" stroke={tone === 'light' ? '#fff' : 'var(--brand-ink)'} strokeWidth="4" />
      <circle cx="24.5" cy="7.5" r="4.5" fill="var(--brand-accent)" />
    </svg>
  )
}

/**
 * Brand slot. Renders either the built-in mark + wordmark or a supplied logo
 * image, based on `brand.logo` — so a rebrand never touches this component's callers.
 */
export function Logo({ tone = 'dark', className, size = 'md' }: { tone?: 'dark' | 'light'; className?: string; size?: 'md' | 'lg' }) {
  const content =
    brand.logo.type === 'image' && brand.logo.src ? (
      <img
        src={tone === 'light' && brand.logo.srcOnDark ? brand.logo.srcOnDark : brand.logo.src}
        alt=""
        width={400}
        height={240}
        decoding="async"
        className={cn('w-auto', size === 'lg' ? 'h-14' : 'h-9')}
      />
    ) : (
      <>
        <LogoMark tone={tone} className={size === 'lg' ? 'size-10' : 'size-8'} />
        <span className={cn('font-display font-bold tracking-[-0.03em] lowercase', size === 'lg' ? 'text-3xl' : 'text-[1.35rem]', tone === 'light' ? 'text-white' : 'text-ink')}>
          {brand.logo.wordmark}
        </span>
      </>
    )

  return (
    <Link to="/" className={cn('inline-flex items-center gap-2', className)} aria-label={`${brand.name} — home`}>
      {content}
    </Link>
  )
}
