import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/format'

/**
 * Accessible dialog built on the native <dialog> element: focus trapping,
 * Escape-to-close and an inert background come from the platform.
 * `variant` controls placement: centred modal, side drawer, or bottom sheet.
 */
export interface DialogProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  hideHeader?: boolean
}

type Variant = 'modal' | 'drawer-right' | 'sheet'

const sizeCls = { sm: 'sm:max-w-sm', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl', xl: 'sm:max-w-5xl' }

function BaseDialog({ open, onClose, title, description, children, footer, size = 'md', className, hideHeader, variant }: DialogProps & { variant: Variant }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descId = useId()
  const sheet = variant === 'sheet'

  // Bottom sheets can be swiped down by their handle/header to dismiss.
  const dragStart = useRef<number | null>(null)
  const [dragY, setDragY] = useState(0)
  const endDrag = () => {
    if (dragY > 90) onClose()
    dragStart.current = null
    setDragY(0)
  }
  const dragHandlers = sheet
    ? {
        onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
          if ((e.target as HTMLElement).closest('button')) return
          dragStart.current = e.clientY
          e.currentTarget.setPointerCapture(e.pointerId)
        },
        onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
          if (dragStart.current !== null) setDragY(Math.max(0, e.clientY - dragStart.current))
        },
        onPointerUp: endDrag,
        onPointerCancel: endDrag,
      }
    : {}

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) {
      el.showModal()
      document.documentElement.style.overflow = 'hidden'
    } else if (!open && el.open) {
      el.close()
    }
    return () => {
      if (open) document.documentElement.style.overflow = ''
    }
  }, [open])

  const layout: Record<Variant, string> = {
    modal:
      'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-2xl animate-pop-in ' + sizeCls[size],
    'drawer-right':
      'ml-auto mr-0 my-0 h-dvh max-h-dvh w-full max-w-sm rounded-none animate-sheet-right',
    sheet:
      'mx-auto mb-0 mt-auto max-h-[90dvh] w-full max-w-none rounded-t-3xl animate-sheet-up sm:m-auto sm:max-w-lg sm:rounded-2xl',
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself) closes it.
        if (e.target === e.currentTarget) onClose()
      }}
      className={cn('bg-white p-0 text-ink shadow-lift backdrop:animate-fade-in', layout[variant], className)}
      style={dragY ? { transform: `translateY(${dragY}px)`, transition: 'none' } : undefined}
    >
      {open && (
        <div className="flex max-h-[inherit] flex-col">
          <div {...dragHandlers} className={cn(sheet && 'touch-none sm:touch-auto')}>
          {sheet && (
            <div className="flex justify-center pt-2.5 pb-1 sm:hidden" aria-hidden>
              <span className="h-1 w-10 rounded-full bg-ink/15" />
            </div>
          )}
          {!hideHeader && (
            <header className={cn('flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6', sheet && 'pt-2 sm:pt-4')}>
              <div className="min-w-0">
                {title && (
                  <h2 id={titleId} className="text-lg font-semibold">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descId} className="mt-0.5 text-sm text-muted">
                    {description}
                  </p>
                )}
              </div>
              <button type="button" onClick={onClose} className="-mr-2 grid size-10 shrink-0 place-items-center rounded-full hover:bg-sand" aria-label="Close">
                <X className="size-5" />
              </button>
            </header>
          )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">{children}</div>
          {footer && <footer className="border-t border-line px-5 py-4 pb-safe sm:px-6">{footer}</footer>}
        </div>
      )}
    </dialog>
  )
}

export function Modal(props: DialogProps) {
  return <BaseDialog {...props} variant="modal" />
}

export function Drawer({ side = 'right', ...props }: DialogProps & { side?: 'right' | 'bottom' }) {
  return <BaseDialog {...props} variant={side === 'right' ? 'drawer-right' : 'sheet'} />
}
