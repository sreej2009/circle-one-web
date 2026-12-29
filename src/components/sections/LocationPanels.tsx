import { useState } from 'react'
import { ArrowRight, BellRing } from 'lucide-react'
import { brand } from '@/config/brand'
import { routes, site } from '@/config/site'
import { cn, formatPrice } from '@/lib/format'
import { staticDestinations } from '@/services/propertyService'
import type { Destination } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'

/** Opens WhatsApp with the message pre-filled, so the request reaches the team without a backend. */
const notifyHref = (city: string) =>
  `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(`Hi ${brand.name}, please let me know when your ${city} house opens.`)}`

/**
 * One location. Below `lg` it is a normal photo card with everything visible.
 * From `lg` up it is a panel in an expanding row: collapsed panels show only
 * the name, the active one opens to show details and actions.
 */
function LocationPanel({ destination: d, active, onActivate, fromPrice, page }: { destination: Destination; active: boolean; onActivate: () => void; fromPrice?: number; page: boolean }) {
  const Heading = page ? 'h2' : 'h3'
  const open = d.status === 'active'
  return (
    <li
      onMouseEnter={onActivate}
      className={cn(
        'on-dark relative isolate flex flex-col justify-end overflow-hidden rounded-3xl bg-ink text-white',
        'lg:min-h-0 lg:min-w-0 lg:basis-0 lg:transition-[flex-grow] lg:duration-700 lg:ease-[cubic-bezier(0.22,1,0.36,1)]',
        page ? (open ? 'min-h-[30rem] sm:col-span-2' : 'min-h-[21rem]') : 'min-h-[27rem] w-[82%] max-w-[360px] shrink-0 snap-start lg:w-auto lg:max-w-none lg:shrink',
        active ? 'lg:grow-[5]' : 'lg:grow',
      )}
    >
      <Img image={d.image} width={1280} priority={page && open} sizes="(min-width: 1024px) 55vw, 100vw" className="absolute inset-0 -z-20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-black/10" aria-hidden />

      {/* Desktop only: the whole panel is the control. Sits under the details so their links stay clickable. */}
      <button
        type="button"
        onClick={onActivate}
        aria-expanded={active}
        aria-label={`${d.city}, ${open ? 'open now' : 'coming soon'}`}
        className="absolute inset-0 hidden rounded-3xl focus-visible:-outline-offset-4 lg:block"
      />
      {!open && (
        <span aria-hidden className={cn('pointer-events-none absolute top-5 left-1/2 hidden -translate-x-1/2 transition-opacity lg:block', active ? 'opacity-0 duration-150' : 'delay-200 duration-300')}>
          <Badge tone="light">Soon</Badge>
        </span>
      )}
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute bottom-7 left-1/2 hidden -translate-x-1/2 rotate-180 font-display text-3xl font-semibold tracking-tight whitespace-nowrap transition-opacity [writing-mode:vertical-rl] lg:block',
          active ? 'opacity-0 duration-150' : 'opacity-100 delay-200 duration-300',
        )}
      >
        {d.city}
      </span>

      <div
        className={cn(
          'pointer-events-none relative p-6 sm:p-8 lg:w-[28rem] lg:transition-[opacity,visibility]',
          active ? 'lg:visible lg:opacity-100 lg:delay-200 lg:duration-500' : 'lg:invisible lg:opacity-0 lg:duration-100',
        )}
      >
        <Badge tone={open ? 'accent' : 'light'}>{open ? 'Open now' : 'Coming soon'}</Badge>
        <Heading className={cn('mt-4 leading-[0.95] font-semibold text-white lg:text-6xl', open ? 'text-5xl sm:text-6xl' : 'text-4xl')}>{d.city}</Heading>
        <p className="mt-2 font-medium text-white/85">{d.area}</p>
        <p className="mt-3 max-w-sm leading-relaxed text-white/75">{d.blurb}</p>
        <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3">
          {open ? (
            <>
              <ButtonLink to={routes.property(d.slug)} iconRight={<ArrowRight className="size-4" aria-hidden />}>
                View the house
              </ButtonLink>
              {fromPrice !== undefined && <span className="text-sm text-white/85">Beds from {formatPrice(fromPrice)} a night</span>}
            </>
          ) : (
            <ButtonLink to={notifyHref(d.city)} target="_blank" rel="noreferrer" variant="light" iconLeft={<BellRing className="size-4" aria-hidden />}>
              Tell me when it opens
              <span className="sr-only">: {d.city}, on WhatsApp</span>
            </ButtonLink>
          )}
        </div>
      </div>
    </li>
  )
}

/**
 * Every location as an expanding row on desktop. Below `lg`, the `page` variant
 * stacks the cards and the `section` variant (homepage) makes them swipeable.
 */
export function LocationPanels({ fromPrice, variant = 'section', className }: { fromPrice?: number; variant?: 'page' | 'section'; className?: string }) {
  const [active, setActive] = useState<string>(site.primaryPropertySlug)
  const page = variant === 'page'
  return (
    <ul
      className={cn(
        'gap-4 lg:flex lg:h-[clamp(28rem,62vh,40rem)] lg:gap-2.5',
        page ? 'grid sm:grid-cols-2' : 'no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:overflow-visible lg:px-0',
        className,
      )}
    >
      {staticDestinations.map((d) => (
        <LocationPanel key={d.slug} destination={d} page={page} active={active === d.slug} onActivate={() => setActive(d.slug)} fromPrice={d.slug === site.primaryPropertySlug ? fromPrice : undefined} />
      ))}
    </ul>
  )
}
