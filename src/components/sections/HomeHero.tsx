import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { m } from 'framer-motion'
import { ArrowUpRight, Pause, Play } from 'lucide-react'
import { brand } from '@/config/brand'
import { routes } from '@/config/site'
import { media } from '@/data/media'
import { useMediaQuery } from '@/hooks/useUi'
import { cn } from '@/lib/format'
import { coverSizes } from '@/lib/styles'
import { staticDestinations } from '@/services/propertyService'
import type { ImageAsset } from '@/types'
import { SearchBar } from '@/components/booking/SearchBar'
import { Img } from '@/components/ui/Img'

const ease = [0.22, 1, 0.36, 1] as const

/** Keep in step with `--animate-hero-progress` in index.css. */
const SLIDE_MS = 6000

const backdrops: { slug: string; image: ImageAsset; position?: string }[] = [
  { slug: 'coimbatore', image: media.hero, position: 'object-[42%_70%]' },
  { slug: 'kodaikanal', image: media.heroKodaikanal, position: 'object-[60%_40%]' },
  { slug: 'ooty', image: media.heroOoty },
  { slug: 'kerala', image: media.keralaBackwaters },
]

const slides = backdrops.flatMap((b) => {
  const d = staticDestinations.find((x) => x.slug === b.slug)
  return d ? [{ ...b, city: d.city, caption: d.status === 'active' ? `Now open in ${d.city}` : `${d.city}, coming soon` }] : []
})

/** Full-height homepage hero: centred headline and search over a slideshow of our locations. */
export function HomeHero() {
  const [a, b, c] = brand.heroLine
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  // `previous` stays visible underneath while the current slide fades in over it.
  const [{ current, previous }, setSlide] = useState({ current: 0, previous: 0 })
  const [paused, setPaused] = useState(false)
  // Only the first photo loads with the page; the rest follow once it has settled.
  const [loadAll, setLoadAll] = useState(false)
  const playing = !paused && !reducedMotion

  const show = (next: number) => setSlide((s) => (s.current === next ? s : { current: next, previous: s.current }))

  useEffect(() => {
    const t = setTimeout(() => setLoadAll(true), 1500)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => setSlide((s) => ({ current: (s.current + 1) % slides.length, previous: s.current })), SLIDE_MS)
    return () => clearTimeout(t)
  }, [playing, current])

  // z-10: the search popovers can overhang the next section and must paint above it.
  return (
    <section className="on-dark relative isolate z-10 flex min-h-svh flex-col bg-ink text-white" aria-labelledby="hero-heading">
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
        {slides.map((s, i) => {
          const isCurrent = i === current
          return (
            (i === 0 || loadAll) && (
              <div
                key={s.slug}
                className={cn(
                  'absolute inset-0',
                  isCurrent ? 'z-[2] opacity-100 transition-opacity duration-[1400ms] ease-out' : i === previous ? 'z-[1] opacity-100' : 'opacity-0',
                )}
              >
                <div className={cn('size-full', isCurrent || i === previous ? 'scale-100 transition-transform duration-[7000ms] ease-out' : 'scale-[1.08]')}>
                  <Img image={s.image} decorative priority={i === 0} width={2000} sizes={coverSizes.hero} className={cn('bg-transparent', s.position)} />
                </div>
              </div>
            )
          )
        })}
        <div className="absolute inset-0 z-[3] bg-black/20" />
        <div className="absolute inset-0 z-[3] bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.42),transparent_70%)]" />
        <div className="absolute inset-0 z-[3] bg-gradient-to-t from-black/60 via-transparent to-black/45" />
      </div>

      <div className="container-page relative z-10 flex flex-1 flex-col items-center justify-center pt-[calc(var(--nav-h)+1.5rem)] pb-6 text-center">
        <h1 id="hero-heading" className="text-[3.4rem] leading-[0.92] font-semibold tracking-[-0.035em] text-white sm:text-7xl lg:text-[6.5rem]">
          {[a, b].map((word, i) => (
            <m.span key={word} className="inline-block pr-[0.25em]" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.1 + i * 0.1 }}>
              {word}
            </m.span>
          ))}
          <m.span className="serif-accent inline-block text-accent" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.3 }}>
            {c}
          </m.span>
        </h1>
        <m.p className="mt-5 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.4 }}>
          A social hostel for backpackers, students and remote workers who don’t want to travel alone.
        </m.p>
        <m.div className="mt-8 w-full max-w-5xl text-left text-ink sm:mt-10" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.5 }}>
          <SearchBar />
        </m.div>
      </div>

      <div className="container-page flex items-center justify-between gap-x-2 pb-4 max-md:pb-[calc(var(--bottom-nav-h)+0.5rem)]">
        <Link to={routes.locations} className="inline-flex min-h-11 items-center gap-1 text-[0.8rem] font-medium whitespace-nowrap text-white/90 sm:gap-1.5 sm:text-base hover:text-white">
          {slides[current].caption} <ArrowUpRight className="size-4" aria-hidden />
        </Link>
        <div className="flex items-center" role="group" aria-label="Background photos">
          {slides.map((s, i) => (
            <button key={s.slug} type="button" onClick={() => show(i)} aria-label={`Show ${s.city}`} aria-current={i === current ? 'true' : undefined} className="grid h-11 w-6 place-items-center sm:w-12">
              <span className="block h-[3px] w-5 overflow-hidden rounded-full bg-white/35 sm:w-10">
                {i === current && <span className={cn('block h-full origin-left rounded-full bg-white', playing && 'animate-hero-progress')} />}
              </span>
            </button>
          ))}
          {!reducedMotion && (
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play background slideshow' : 'Pause background slideshow'} className="grid size-11 sm:ml-1 place-items-center rounded-full text-white/85 hover:bg-white/10 hover:text-white">
              {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
