import type { ReactNode } from 'react'
import { formatPrice } from '@/lib/format'

/**
 * Sticky bottom CTA for mobile (hidden ≥ md). Stacks directly above the
 * MobileBottomNav when it is visible. Pages that use it add `pb-24 md:pb-0`
 * so the footer isn't covered.
 */
export function MobileBookingBar({ price, priceSuffix = '/ night', caption, action }: { price?: number; priceSuffix?: string; caption?: ReactNode; action: ReactNode }) {
  return (
    <div className="print-hidden above-bottom-nav fixed inset-x-0 z-40 border-t border-line bg-white/95 px-4 pt-3 backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
        <div className="min-w-0">
          {price !== undefined && (
            <p className="text-sm leading-tight">
              <span className="text-muted">From </span>
              <span className="font-display text-lg font-semibold">{formatPrice(price)}</span>
              <span className="text-muted"> {priceSuffix}</span>
            </p>
          )}
          {caption && <p className="truncate text-xs text-muted">{caption}</p>}
        </div>
        <div className="shrink-0">{action}</div>
      </div>
    </div>
  )
}
