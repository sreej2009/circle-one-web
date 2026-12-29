import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarHeart, Compass, MapPin, Navigation, Train, Trees, UtensilsCrossed, UsersRound } from 'lucide-react'
import { routes } from '@/config/site'
import { media } from '@/data/media'
import { cn } from '@/lib/format'
import type { Property } from '@/types'
import { ButtonLink } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Motion'
import { coverSizes } from '@/lib/styles'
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

const highlights = [
  { icon: UsersRound, title: 'Meet', text: 'Common areas and events that make conversation easy.' },
  { icon: Compass, title: 'Explore', text: 'Coimbatore, the Nilgiris and the Western Ghats, with people to go with.' },
  { icon: CalendarHeart, title: 'Connect', text: 'Open mics, walks, workshops and long dinners at one table.' },
]

/** Editorial community block: one strong image pair, one statement, three short highlights. */
export function CommunitySection({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const dark = tone === 'dark'
  return (
    <section className={cn('overflow-hidden py-20 sm:py-28', dark ? 'on-dark bg-ink text-white' : 'bg-sand')} aria-labelledby="community-heading">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative pb-10 sm:pb-14 lg:pb-0">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl sm:aspect-[5/4] lg:aspect-[4/5]">
            <Img image={media.meetPeople} width={1100} sizes="(min-width: 1024px) 45vw, 100vw" />
          </div>
          <div className={cn('absolute right-0 bottom-0 w-[42%] overflow-hidden rounded-2xl border-[6px] lg:-right-8 lg:-bottom-8', dark ? 'border-ink' : 'border-sand')}>
            <div className="aspect-[3/4]">
              <Img image={media.explore} aspect={3 / 4} width={500} sizes="(min-width: 1024px) 20vw, 42vw" />
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className={dark ? 'eyebrow-light' : 'eyebrow'}>The Circle</p>
            <h2 id="community-heading" className={cn('mt-4 text-[2.75rem] leading-[0.98] font-semibold sm:text-6xl lg:text-7xl', dark && 'text-white')}>
              More than <span className="serif-accent text-accent">a bed.</span>
            </h2>
            <p className={cn('mt-5 max-w-md text-lg leading-relaxed', dark ? 'text-white/70' : 'text-muted')}>A place to stay, meet people and experience the city together.</p>
          </Reveal>
          <Stagger className={cn('mt-10 divide-y border-y', dark ? 'divide-white/10 border-white/10' : 'divide-line border-line')}>
            {highlights.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="flex items-start gap-4 py-5">
                <Icon className={cn('mt-1 size-5 shrink-0', dark ? 'text-accent' : 'text-accent-text')} strokeWidth={1.8} aria-hidden />
                <div>
                  <h3 className={cn('font-sans text-lg font-semibold', dark && 'text-white')}>{title}</h3>
                  <p className={cn('mt-1 leading-relaxed', dark ? 'text-white/65' : 'text-muted')}>{text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal delay={0.1}>
            <Link to={routes.events} className={cn('mt-8 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4 transition-colors', dark ? 'decoration-white/30 hover:decoration-accent' : 'decoration-ink/25 hover:decoration-accent')}>
              See what’s on <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Reveal>
        </div>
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

