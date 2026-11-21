import { useId, useState } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/format'

export function Accordion({ items, className }: { items: { question: string; answer: string }[]; className?: string }) {
  const [open, setOpen] = useState<number | null>(0)
  const baseId = useId()
  return (
    <div className={cn('divide-y divide-line border-y border-line', className)}>
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.question}>
            <h3>
              <button
                type="button"
                id={`${baseId}-h${i}`}
                aria-expanded={isOpen}
                aria-controls={`${baseId}-p${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left font-sans text-base font-semibold sm:text-lg"
              >
                {item.question}
                <Plus className={cn('size-5 shrink-0 transition-transform duration-300', isOpen && 'rotate-45')} aria-hidden />
              </button>
            </h3>
            <div
              id={`${baseId}-p${i}`}
              role="region"
              aria-labelledby={`${baseId}-h${i}`}
              className={cn('grid transition-[grid-template-rows] duration-300 ease-out', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
            >
              <div className="overflow-hidden">
                <p className="max-w-3xl pb-5 leading-relaxed text-muted">{item.answer}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
