import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import type { ToastItem } from '@/context/ToastContext'
import { cn } from '@/lib/format'

const icons = {
  success: <CheckCircle2 className="size-5 text-success" aria-hidden />,
  error: <XCircle className="size-5 text-danger" aria-hidden />,
  info: <Info className="size-5 text-ink" aria-hidden />,
}

export function ToastViewport({ items, onDismiss }: { items: ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <div aria-live="polite" aria-relevant="additions" className="pointer-events-none fixed inset-x-0 top-[calc(var(--nav-h)+8px)] z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6">
      {items.map((t) => (
        <div
          key={t.id}
          role={t.tone === 'error' ? 'alert' : 'status'}
          className={cn('pointer-events-auto flex w-full max-w-sm animate-pop-in items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-lift')}
        >
          {icons[t.tone]}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{t.title}</p>
            {t.description && <p className="mt-0.5 text-sm text-muted">{t.description}</p>}
          </div>
          <button type="button" onClick={() => onDismiss(t.id)} className="-m-1 grid size-8 place-items-center rounded-full hover:bg-sand" aria-label="Dismiss notification">
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
