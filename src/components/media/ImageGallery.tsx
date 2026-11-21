import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Grid2x2 } from 'lucide-react'
import { AnimatePresence, m } from 'framer-motion'
import { cn } from '@/lib/format'
import type { ImageAsset } from '@/types'
import { Img } from '@/components/ui/Img'
import { Modal } from '@/components/ui/Modal'

/**
 * Editorial gallery: one hero image + 4 tiles on desktop, swipeable
 * carousel on mobile, and a full lightbox for every photo.
 */
export function ImageGallery({ images, title, priority }: { images: ImageAsset[]; title: string; priority?: boolean }) {
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [mobileIndex, setMobileIndex] = useState(0)
  const tiles = images.slice(1, 5)

  return (
    <>
      {/* Mobile carousel */}
      <div className="relative -mx-4 sm:-mx-6 md:hidden">
        <div
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => {
            const el = e.currentTarget
            setMobileIndex(Math.round(el.scrollLeft / el.clientWidth))
          }}
          aria-label={`${title} photos`}
        >
          {images.map((img, i) => (
            <button key={img.src} type="button" onClick={() => setLightbox(i)} className="aspect-[4/3] w-full shrink-0 snap-center" aria-label={`Open photo ${i + 1} of ${images.length}`}>
              <Img image={img} aspect={4 / 3} width={800} sizes="100vw" priority={priority && i === 0} />
            </button>
          ))}
        </div>
        <span className="absolute right-4 bottom-3 rounded-full bg-ink/75 px-2.5 py-1 text-xs font-semibold text-white tabular-nums" aria-live="polite">
          {mobileIndex + 1} / {images.length}
        </span>
      </div>

      {/* Desktop mosaic */}
      <div className="relative hidden h-[min(560px,62vh)] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl md:grid">
        <button type="button" onClick={() => setLightbox(0)} className="group col-span-2 row-span-2 overflow-hidden" aria-label="Open photo 1">
          <Img image={images[0]} width={1400} sizes="50vw" priority={priority} className="transition-transform duration-700 group-hover:scale-[1.03]" />
        </button>
        {tiles.map((img, i) => (
          <button key={img.src} type="button" onClick={() => setLightbox(i + 1)} className="group overflow-hidden" aria-label={`Open photo ${i + 2}`}>
            <Img image={img} width={700} sizes="25vw" className="transition-transform duration-700 group-hover:scale-[1.04]" />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setLightbox(0)}
          className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-soft hover:bg-sand"
        >
          <Grid2x2 className="size-4" aria-hidden /> Show all {images.length} photos
        </button>
      </div>

      <Lightbox images={images} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} title={title} />
    </>
  )
}

function Lightbox({ images, index, onClose, onIndex, title }: { images: ImageAsset[]; index: number | null; onClose: () => void; onIndex: (i: number) => void; title: string }) {
  const open = index !== null
  const go = useCallback((d: number) => index !== null && onIndex((index + d + images.length) % images.length), [index, images.length, onIndex])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, go])

  return (
    <Modal open={open} onClose={onClose} size="xl" title={title} description={index !== null ? `Photo ${index + 1} of ${images.length}` : undefined}>
      {index !== null && (
        <div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-sand">
            <AnimatePresence mode="wait" initial={false}>
              <m.div key={index} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <Img image={images[index]} width={1600} sizes="(min-width: 1024px) 64rem, 100vw" priority />
              </m.div>
            </AnimatePresence>
            <button type="button" onClick={() => go(-1)} className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-soft hover:bg-white" aria-label="Previous photo">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => go(1)} className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-soft hover:bg-white" aria-label="Next photo">
              <ChevronRight className="size-5" />
            </button>
          </div>
          <p className="mt-3 text-sm text-muted">{images[index].alt}</p>
          <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                onClick={() => onIndex(i)}
                className={cn('h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity', i === index ? 'border-ink' : 'border-transparent opacity-60 hover:opacity-100')}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
              >
                <Img image={img} aspect={3 / 2} width={200} sizes="96px" />
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  )
}
