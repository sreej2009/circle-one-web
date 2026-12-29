import type { CSSProperties } from 'react'
import { m } from 'framer-motion'
import { brand } from '@/config/brand'
import { routes, site } from '@/config/site'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { cn } from '@/lib/format'
import { propertyService, staticDestinations } from '@/services/propertyService'
import type { Destination } from '@/types'
import { LocationPanels } from '@/components/sections/LocationPanels'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Motion'

const numberWords = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']
const inWords = (n: number) => numberWords[n] ?? String(n)

const ROAD_SECONDS = 1.4

/** Upcoming hill locations placed to scale by road distance from the open house. */
function RoadFromHome({ home, stops }: { home: Destination; stops: (Destination & { roadKm: number })[] }) {
  const furthest = Math.max(...stops.map((s) => s.roadKm))
  return (
    <section className="bg-sand py-20 sm:py-28" aria-labelledby="road-heading">
      <div className="container-page">
        <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 id="road-heading" className="text-4xl leading-[1.02] font-semibold sm:text-5xl lg:text-6xl">
              Can’t wait? <span className="serif-accent">Take the road up.</span>
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">Sleep in {home.city} and see the hills now. They’re all a drive away.</p>
          </div>
          <ButtonLink to={routes.bookingSearch} variant="dark" size="lg" className="self-start lg:self-auto">
            Book {home.city}
          </ButtonLink>
        </Reveal>

        <div className="relative mt-14 lg:mt-20">
          {/* Desktop: the road draws itself, and each stop appears as the line reaches it. */}
          <m.div
            className="absolute inset-x-0 top-0 hidden h-0.5 origin-left bg-ink/20 lg:block"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: ROAD_SECONDS, ease: 'linear' }}
            aria-hidden
          />
          <ol className="relative ml-1.5 space-y-9 border-l-2 border-ink/15 lg:ml-0 lg:h-24 lg:space-y-0 lg:border-l-0" aria-label={`Road distance from ${home.city}`}>
            {[{ ...home, roadKm: 0 }, ...stops].map((s) => {
              const last = s.roadKm === furthest
              return (
                <m.li
                  key={s.slug}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: (s.roadKm / furthest) * ROAD_SECONDS }}
                  className={cn('relative whitespace-nowrap pl-7 lg:absolute lg:top-0 lg:left-(--stop) lg:pt-7 lg:pl-0', last && 'lg:-translate-x-full lg:text-right')}
                  style={{ '--stop': `${(s.roadKm / furthest) * 100}%` } as CSSProperties}
                >
                  <span className={cn('absolute top-1.5 -left-[8px] size-3.5 rounded-full border-2 lg:-top-1.5', last ? 'lg:right-0 lg:left-auto' : 'lg:left-0', s.roadKm === 0 ? 'border-accent bg-accent' : 'border-ink bg-sand')} aria-hidden />
                  <span className="block font-display text-xl font-semibold">{s.city}</span>
                  <span className="mt-0.5 block text-muted">{s.roadKm === 0 ? 'You sleep here' : `≈ ${s.roadKm} km by road`}</span>
                </m.li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}

export default function LocationsPage() {
  const home = staticDestinations.find((d) => d.slug === site.primaryPropertySlug) ?? staticDestinations[0]
  const upcoming = staticDestinations.filter((d) => d.status === 'coming-soon')
  const openCount = staticDestinations.length - upcoming.length
  const stops = upcoming.filter((d): d is Destination & { roadKm: number } => d.roadKm !== undefined).sort((a, b) => a.roadKm - b.roadKm)
  const credits = staticDestinations.flatMap((d) => (d.imageCredit ? [{ slug: d.slug, city: d.city, ...d.imageCredit }] : []))

  const { data: rooms } = useAsync(() => propertyService.listRooms(home.slug), [home.slug])
  const fromPrice = rooms?.length ? Math.min(...rooms.map((r) => r.price.amount)) : undefined

  useSeo({
    title: 'Locations',
    description: `${brand.name} is open in ${home.city}. Coming soon: ${upcoming.map((d) => d.city).join(', ')}.`,
  })

  return (
    <>
      <section className="container-page pt-[calc(var(--nav-h)+2.5rem)] pb-16 sm:pb-20 lg:pt-[calc(var(--nav-h)+3rem)]" aria-labelledby="locations-heading">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h1 id="locations-heading" className="text-[2.75rem] leading-[0.98] font-semibold sm:text-6xl lg:shrink-0 xl:text-7xl">
            {inWords(openCount)} {openCount === 1 ? 'house' : 'houses'} open. <span className="serif-accent text-accent-text lg:block">{inWords(upcoming.length)} more on the way.</span>
          </h1>
          <p className="max-w-sm text-lg leading-relaxed text-muted lg:pb-2">
            {home.city} is taking bookings today. Next we’re heading for the hills, then across the border to Kerala.
          </p>
        </div>

        <LocationPanels variant="page" fromPrice={fromPrice} className="mt-10 lg:mt-12" />
      </section>

      {stops.length > 0 && <RoadFromHome home={home} stops={stops} />}

      {credits.length > 0 && (
        <p id="photo-credits" className="container-page py-6 text-xs leading-relaxed text-muted">
          Photos, cropped:{' '}
          {credits.map((c, i) => (
            <span key={c.slug}>
              {i > 0 && ' · '}
              {c.city} by{' '}
              <a href={c.source} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                {c.author}
              </a>{' '}
              (
              <a href={c.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                {c.license}
              </a>
              )
            </span>
          ))}
        </p>
      )}
    </>
  )
}
