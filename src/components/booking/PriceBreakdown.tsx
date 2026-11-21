import { Info } from 'lucide-react'
import { formatPrice, plural } from '@/lib/format'
import { cn } from '@/lib/format'
import type { PriceQuote } from '@/types'

export function PriceBreakdown({ quote, className, compact }: { quote: PriceQuote; className?: string; compact?: boolean }) {
  return (
    <div className={className}>
      <dl className="space-y-2.5 text-[0.95rem]">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">
            {formatPrice(quote.nightlyRate)} × {quote.unitLabel} × {plural(quote.nights, 'night')}
          </dt>
          <dd className="tabular-nums">{formatPrice(quote.subtotal)}</dd>
        </div>
        {quote.discount > 0 && (
          <div className="flex justify-between gap-4 text-success">
            <dt>Discount</dt>
            <dd className="tabular-nums">−{formatPrice(quote.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-muted">
            Taxes ({quote.taxLabel} {Math.round(quote.taxRate * 100)}%)
          </dt>
          <dd className="tabular-nums">{formatPrice(quote.taxes)}</dd>
        </div>
        <div className={cn('flex items-baseline justify-between gap-4 border-t border-line pt-3', compact ? 'text-base' : 'text-lg')}>
          <dt className="font-semibold">Total</dt>
          <dd className="font-display font-semibold tabular-nums">{formatPrice(quote.total)}</dd>
        </div>
      </dl>
      {!quote.isFinal && (
        <p className="mt-3 flex items-start gap-1.5 text-xs text-muted">
          <Info className="mt-px size-3.5 shrink-0" aria-hidden />
          Estimate. The final price is confirmed before you pay.
        </p>
      )}
    </div>
  )
}
