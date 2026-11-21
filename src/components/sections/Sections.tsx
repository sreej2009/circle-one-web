import type { ReactNode } from 'react'
import { ArrowRight, Briefcase, CalendarHeart, Compass, MapPin, Navigation, Train, Trees, UtensilsCrossed, UsersRound } from 'lucide-react'
import { media } from '@/data/media'
import { cn } from '@/lib/format'
import type { Property } from '@/types'
import { ButtonLink } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Motion'
import { carousel, coverSizes } from '@/lib/styles'
import { SectionHeading } from '@/components/ui/Typography'

/* -------------------------------- CTASection -------------------------------- */

export function CTASection({
  title,
  description,
  primary,
  secondary,
  image = media.friendsSunset,
}: {
  title: ReactNode
  description?: ReactNode
  primary: { label: string; to: string }
  secondary?: { label: string; to: string }
  image?: typeof media.friendsSunset
}) {
  return (
    <section className="container-page py-16 sm:py-24" aria-label="Call to action">
      <Reveal>
        <div className="on-dark relative isolate overflow-hidden rounded-3xl bg-ink px-6 py-16 text-white sm:px-12 sm:py-20 lg:px-16 lg:py-24">
          <Img image={image} decorative width={1600} sizes={coverSizes.banner} className="absolute inset-0 -z-10 opacity-45" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/75 to-ink/20" aria-hidden />
          <div className="max-w-xl">
            <h2 className="text-4xl leading-[1.02] font-semibold sm:text-5xl lg:text-6xl">{title}</h2>
            {description && <p className="mt-5 text-lg leading-relaxed text-white/75">{description}</p>}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to={primary.to} size="lg" iconRight={<ArrowRight className="size-4" aria-hidden />}>
                {primary.label}
              </ButtonLink>
              {secondary && (
                <ButtonLink to={secondary.to} size="lg" variant="light" className="bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20">
                  {secondary.label}
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

/* ----------------------------- CommunitySection ----------------------------- */

const pillars = [
  { icon: UsersRound, title: 'Meet people', text: 'A lounge where you’ll actually talk to people, not just nod at them on the way to the shower.', image: media.meetPeople },
  { icon: Briefcase, title: 'Work together', text: 'Fast Wi-Fi, good desks and co-working mornings for remote workers and founders.', image: media.workTogether },
  { icon: Compass, title: 'Explore the city', text: 'City walks, food trails and weekend trips to the Nilgiris, planned with people who live here.', image: media.explore },
  { icon: CalendarHeart, title: 'Join events', text: 'Open mics, game nights and community dinners. Something on most evenings.', image: media.joinEvents },
]

export function CommunitySection({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const dark = tone === 'dark'
  return (
    <section className={cn('py-20 sm:py-28', dark ? 'on-dark bg-ink text-white' : 'bg-sand')} aria-labelledby="community-heading">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          <Reveal>
            <p className={dark ? 'eyebrow-light' : 'eyebrow'}>The Circle</p>
            <h2 id="community-heading" className={cn('mt-3 text-[2.5rem] leading-[1] font-semibold sm:text-6xl lg:text-7xl', dark && 'text-white')}>
              More than a bed.
              <br />
              <span className="serif-accent text-accent">It’s a community.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className={cn('max-w-lg text-lg leading-relaxed lg:justify-self-end', dark ? 'text-white/70' : 'text-muted')}>
              Most people book Circle One for the price and the location. They tend to come back because of the people they met here. We plan the spaces and the evenings with that in mind.
            </p>
          </Reveal>
        </div>
        <Stagger className={`mt-14 ${carousel.track} sm:grid-cols-2 lg:grid-cols-4`}>
          {pillars.map(({ icon: Icon, title, text, image }) => (
            <StaggerItem key={title} className={`${carousel.item} group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-2xl p-5 text-white sm:aspect-[4/5]`}>
              <Img image={image} decorative aspect={3 / 4} width={640} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 85vw" className="absolute inset-0 -z-10 transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-transparent" aria-hidden />
              <span className="mb-auto grid size-11 place-items-center rounded-full bg-white/15 backdrop-blur-sm transition-colors group-hover:bg-accent group-hover:text-ink">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="text-2xl font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* -------------------------------- LocationCard -------------------------------- */

const nearbyIcon = { transit: Train, food: UtensilsCrossed, sight: MapPin, nature: Trees }

export function LocationSection({ property }: { property: Property }) {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${property.address.area}, ${property.address.city}`)}`
  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr]">
      {/* Stylised map placeholder — swap for an embedded map (Google/Mapbox) once the exact pin is confirmed. */}
      <div className="relative isolate min-h-72 overflow-hidden rounded-2xl border border-line bg-[#eef0ea]" role="img" aria-label={`Map placeholder showing ${property.name} in ${property.address.area}, ${property.address.city}`}>
        <svg className="absolute inset-0 -z-10 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 400" aria-hidden>
          <rect width="600" height="400" fill="#eef0ea" />
          <path d="M-20 300 C 120 260, 200 340, 340 290 S 560 220, 640 250" stroke="#cfe0d1" strokeWidth="38" fill="none" />
          <g stroke="#fff" strokeWidth="14" fill="none" strokeLinecap="round">
            <path d="M0 120 L 600 170" />
            <path d="M120 0 L 220 400" />
            <path d="M380 0 L 330 400" />
            <path d="M0 250 L 600 330" />
          </g>
          <g stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.9">
            <path d="M0 60 L 600 40" />
            <path d="M480 0 L 520 400" />
            <path d="M40 400 L 120 180 L 300 140" />
          </g>
          <ellipse cx="300" cy="215" rx="70" ry="38" fill="#dde9d8" />
        </svg>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
          <div className="relative flex flex-col items-center">
            <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white shadow-lift">{property.name}</span>
            <span className="mt-1 size-4 rounded-full border-4 border-white bg-accent shadow-soft" />
          </div>
        </div>
        <a href={mapsUrl} target="_blank" rel="noreferrer" className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-soft hover:bg-sand">
          <Navigation className="size-4" aria-hidden /> Open in Google Maps
        </a>
      </div>
      <div>
        <p className="font-semibold">{property.address.line1}</p>
        <p className="text-muted">
          {property.address.area}, {property.address.city}, {property.address.state} {property.address.pincode}
        </p>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {property.nearby.map((n) => {
            const Icon = nearbyIcon[n.kind]
            return (
              <li key={n.name} className="flex items-center justify-between gap-4 py-3 text-[0.95rem]">
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="size-4 shrink-0 text-muted" aria-hidden />
                  <span className="truncate">{n.name}</span>
                </span>
                <span className="shrink-0 text-sm text-muted tabular-nums">{n.distance}</span>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-xs text-subtle">Distances are approximate.</p>
      </div>
    </div>
  )
}

/* ------------------------------ PageHero (simple) ------------------------------ */

export function PageHeader({ eyebrow, title, description, children }: { eyebrow?: string; title: ReactNode; description?: ReactNode; children?: ReactNode }) {
  return (
    <header className="border-b border-line bg-sand/60 pt-[calc(var(--nav-h)+3rem)] pb-12 sm:pb-16">
      <div className="container-page">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} description={description} />
        {children}
      </div>
    </header>
  )
}

export function ViewAllLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <ButtonLink to={to} variant="outline" iconRight={<ArrowRight className="size-4" aria-hidden />}>
      {children}
    </ButtonLink>
  )
}

