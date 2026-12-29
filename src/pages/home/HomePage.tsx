import { Link } from 'react-router-dom'
import { m } from 'framer-motion'
import { ArrowRight, CalendarHeart, KeyRound, MapPin, ShieldCheck, Wallet } from 'lucide-react'
import { brand } from '@/config/brand'
import { bookingConfig } from '@/config/booking'
import { routes, site } from '@/config/site'
import { featuredAmenityIds, getAmenities } from '@/data/amenities'
import { media } from '@/data/media'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { formatPrice } from '@/lib/format'
import { eventService } from '@/services/eventService'
import { propertyService } from '@/services/propertyService'
import { SearchBar } from '@/components/booking/SearchBar'
import { EventCard } from '@/components/cards/EventCard'
import { RoomCard } from '@/components/cards/RoomCard'
import { AmenityItem } from '@/components/ui/AmenityItem'
import { ButtonLink } from '@/components/ui/Button'
import { ErrorState, LoadingState } from '@/components/ui/Feedback'
import { Img } from '@/components/ui/Img'
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Motion'
import { SectionHeading } from '@/components/ui/Typography'
import { carousel, coverSizes } from '@/lib/styles'
import { LocationPanels } from '@/components/sections/LocationPanels'
import { CommunitySection, CTASection, ViewAllLink } from '@/components/sections/Sections'

const ease = [0.22, 1, 0.36, 1] as const

function Hero() {
  const [a, b, c] = brand.heroLine
  // z-10: the search popovers overhang the next section and must paint above it.
  return (
    <section className="on-dark relative isolate z-10 bg-ink text-white" aria-labelledby="hero-heading">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <m.div className="size-full" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease }}>
          <Img image={media.hero} priority width={2000} sizes={coverSizes.hero} className="object-[42%_70%]" />
        </m.div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/45" aria-hidden />
      </div>

      <div className="container-page flex min-h-[640px] flex-col justify-end pt-[calc(var(--nav-h)+3rem)] pb-36 sm:min-h-[720px] md:pb-40 lg:min-h-[min(92vh,860px)]">
        <m.p className="eyebrow-light mb-5 inline-flex items-center gap-2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.1 }}>
          Social hostel · Now open in Coimbatore
        </m.p>
        <h1 id="hero-heading" className="max-w-4xl text-[3.4rem] leading-[0.92] font-semibold tracking-[-0.035em] text-white sm:text-7xl lg:text-[6.5rem]">
          {[a, b].map((word, i) => (
            <m.span key={word} className="inline-block pr-[0.25em]" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.2 + i * 0.1 }}>
              {word}
            </m.span>
          ))}
          <m.span className="serif-accent inline-block text-accent" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.4 }}>
            {c}
          </m.span>
        </h1>
        <m.p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.55 }}>
          Clean beds, good showers and a lounge full of people worth meeting. {brand.name} is a social hostel for backpackers, students and remote workers who don’t want to travel alone.
        </m.p>
      </div>

      <div className="container-page relative z-10 -mt-28 -mb-10 md:-mt-24 md:-mb-9">
        <m.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.7 }} className="text-ink">
          <SearchBar />
        </m.div>
      </div>
      {/* White band starts at the panel midline, so the search panel straddles the photo edge. */}
      <div className="h-20 bg-paper md:h-16" aria-hidden />
    </section>
  )
}

function TrustStrip({ fromPrice }: { fromPrice?: number }) {
  const freeWindow = bookingConfig.cancellation.tiers[0].window.replace(/^More than/, 'Up to')
  const items = [
    { icon: Wallet, title: fromPrice ? `Beds from ${formatPrice(fromPrice)}` : 'Beds & private rooms', text: 'Per bed, per night. Taxes shown upfront' },
    { icon: ShieldCheck, title: 'Free cancellation', text: freeWindow },
    { icon: CalendarHeart, title: 'Events most evenings', text: 'Open mics, game nights and city walks' },
    { icon: KeyRound, title: 'Women-only dorm', text: '6 beds with key-card access' },
  ]
  return (
    <section aria-label={`Why stay at ${brand.name}`} className="container-page pt-4 pb-2 md:pt-6">
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-0 md:divide-x md:divide-line md:rounded-2xl md:border md:border-line">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex flex-col gap-2.5 rounded-2xl border border-line p-3.5 sm:flex-row sm:items-start sm:gap-3 md:rounded-none md:border-0 md:px-6 md:py-5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent-text" aria-hidden>
              <Icon className="size-[18px]" strokeWidth={1.9} />
            </span>
            <span className="min-w-0">
              <span className="block text-[0.9rem] leading-snug font-semibold sm:text-[0.95rem]">{title}</span>
              <span className="mt-0.5 block text-[0.8rem] leading-snug text-muted sm:text-sm">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function LocationsSection({ fromPrice }: { fromPrice?: number }) {
  return (
    <section className="container-page pt-20 sm:pt-28" aria-labelledby="locations-heading">
      <Reveal>
        <SectionHeading
          id="locations-heading"
          title={
            <>
              Start in Coimbatore. <span className="serif-accent text-accent-text">The hills are next.</span>
            </>
          }
          action={<ViewAllLink to={routes.locations}>All locations</ViewAllLink>}
        />
      </Reveal>
      <Reveal delay={0.1} className="mt-10 sm:mt-12">
        <LocationPanels fromPrice={fromPrice} />
        <p className="mt-3 text-right text-xs text-muted">
          <Link to={`${routes.locations}#photo-credits`} className="underline underline-offset-2 hover:text-ink">
            Photo credits
          </Link>
        </p>
      </Reveal>
    </section>
  )
}

function PropertyIntro() {
  const { data: property } = useAsync(() => propertyService.getProperty(site.primaryPropertySlug), [])
  const highlights = getAmenities(['wifi', 'lockers', 'attached-washroom', 'community-spaces'])
  return (
    <section className="container-page py-20 sm:py-28" aria-labelledby="intro-heading">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl sm:aspect-[5/4] lg:aspect-[4/5]">
            <Img image={media.lounge} width={1000} sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
          <div className="absolute -right-2 -bottom-8 hidden w-[44%] overflow-hidden rounded-2xl border-[6px] border-paper shadow-lift sm:block lg:-right-10">
            <div className="aspect-[4/5]">
              <Img image={media.dormWood} width={500} sizes="22vw" />
            </div>
          </div>
          <div className="absolute top-5 left-5 rounded-2xl bg-white/95 px-4 py-3 shadow-soft backdrop-blur">
            <p className="text-xs font-medium text-muted">Check-in from</p>
            <p className="font-display text-lg font-semibold">{bookingConfig.checkInTime}</p>
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="eyebrow">{brand.propertyName}</p>
            <h2 id="intro-heading" className="mt-4 text-[2.25rem] leading-[1.03] font-semibold sm:text-5xl lg:text-[3.5rem]">
              Your stay in Coimbatore, <span className="serif-accent">with a community</span> around it.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              {property?.shortDescription ?? 'Dorm beds and private rooms in a sociable hostel, close to the city and a short drive from the Western Ghats.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <MapPin className="size-4 text-accent-text" aria-hidden />
                {property ? `${property.address.area}, ${property.city}` : 'Coimbatore, Tamil Nadu'}
              </span>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2">
              {highlights.map((a) => (
                <li key={a.id}>
                  <AmenityItem amenity={a} />
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink to={routes.property()} variant="dark" size="lg" iconRight={<ArrowRight className="size-4" aria-hidden />}>
                View property
              </ButtonLink>
              <ButtonLink to={routes.rooms()} variant="outline" size="lg">
                See rooms
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function RoomsSection() {
  const { data: rooms, loading, error, reload } = useAsync(() => propertyService.listRooms(site.primaryPropertySlug), [])
  return (
    <section className="bg-sand py-20 sm:py-28" aria-labelledby="rooms-heading">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            id="rooms-heading"
            eyebrow="Rooms & dorms"
            title={
              <>
                Choose your <span className="serif-accent">stay</span>
              </>
            }
            description="Dorm beds are priced per bed and private rooms per room. Every bed comes with a locker, a reading light and fresh linen."
            action={<ViewAllLink to={routes.rooms()}>Compare all rooms</ViewAllLink>}
          />
        </Reveal>
        <div className="mt-12">
          {loading ? (
            <LoadingState variant="cards" label="Loading rooms" />
          ) : error ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : (
            <Stagger className={`${carousel.track} sm:grid-cols-2 sm:gap-5 lg:grid-cols-4`}>
              {rooms?.map((room) => (
                <StaggerItem key={room.id} className={carousel.item}>
                  <RoomCard room={room} />
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </div>
    </section>
  )
}

function AmenitiesSection() {
  const list = getAmenities(featuredAmenityIds)
  return (
    <section className="container-page py-20 sm:py-28" aria-labelledby="amenities-heading">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.6fr]">
        <Reveal>
          <SectionHeading
            id="amenities-heading"
            eyebrow="What’s included"
            title={
              <>
                Everything you need, <span className="serif-accent">nothing you don’t.</span>
              </>
            }
            description="We left out the minibar and the lobby piano and kept what matters on a trip: fast Wi-Fi, a safe place for your things and a comfortable bed."
          />
        </Reveal>
        <Stagger className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {list.map((a) => (
            <StaggerItem key={a.id}>
              <AmenityItem amenity={a} variant="tile" />
            </StaggerItem>
          ))}
          <StaggerItem className="relative col-span-2 min-h-48 overflow-hidden rounded-2xl">
            <Img image={media.kitchen} decorative width={900} sizes="(min-width: 1024px) 40vw, 100vw" className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden />
            <p className="absolute bottom-5 left-5 max-w-xs font-display text-xl leading-snug font-semibold text-white">Plus a shared kitchen, laundry, and filter coffee on tap.</p>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  )
}

function EventsPreview() {
  const { data: events, loading, error, reload } = useAsync(() => eventService.listEvents({ when: 'upcoming', limit: 4 }), [])
  return (
    <section className="container-page py-20 sm:py-28" aria-labelledby="events-heading">
      <Reveal>
        <SectionHeading
          id="events-heading"
          eyebrow="What’s on"
          title={
            <>
              Upcoming at <span className="serif-accent">the Circle</span>
            </>
          }
          description="Most events are free for in-house guests and open to the city, so you’ll meet locals as well as travellers."
          action={<ViewAllLink to={routes.events}>View all events</ViewAllLink>}
        />
      </Reveal>
      <div className="mt-12">
        {loading ? (
          <LoadingState variant="cards" label="Loading events" />
        ) : error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : (
          <Stagger className={`${carousel.track} sm:grid-cols-2 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4`}>
            {events?.map((e) => (
              <StaggerItem key={e.id} className={carousel.item}>
                <EventCard event={e} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  )
}

const collage = [
  { image: media.coffeeCheers, caption: 'Filter coffee, 7 AM', className: 'col-span-6 row-span-2 sm:col-span-4' },
  { image: media.dinnerTable, caption: 'Sunday community dinner', className: 'col-span-6 sm:col-span-5 row-span-3' },
  { image: media.backpacker, caption: 'Day trip to the Nilgiris', className: 'col-span-6 sm:col-span-3 row-span-2' },
  { image: media.temple, caption: 'Old-town walk, Saturday', className: 'col-span-6 row-span-3 sm:col-span-4 sm:row-span-2' },
  { image: media.tent, caption: 'Weekend in the Ghats', className: 'hidden sm:block sm:col-span-3 row-span-2' },
  { image: media.journal, caption: 'Plans for tomorrow', className: 'col-span-12 row-span-2 sm:col-span-5 sm:row-span-1' },
]

function PhotoJournal() {
  return (
    <section className="overflow-hidden bg-sand py-20 sm:py-28" aria-labelledby="journal-heading">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <Reveal>
            <p className="eyebrow">Notes from the house</p>
            <h2 id="journal-heading" className="mt-3 max-w-3xl text-[2.25rem] leading-[1.02] font-semibold sm:text-5xl lg:text-6xl">
              A week at Circle One, <span className="serif-accent">in pictures.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-xs text-sm leading-relaxed text-muted lg:text-right">
              Share yours with <span className="font-semibold text-ink">{brand.social[0]?.handle}</span>. Our favourites end up on the lounge wall.
            </p>
          </Reveal>
        </div>
        <Stagger className="mt-12 grid auto-rows-[88px] grid-cols-12 gap-3 sm:auto-rows-[110px] sm:gap-4 lg:auto-rows-[128px]">
          {collage.map(({ image, caption, className }, i) => (
            <StaggerItem key={caption} className={`group relative overflow-hidden rounded-2xl ${className}`}>
              <Img image={image} width={800} sizes="(min-width: 640px) 40vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.04]" />
              <p className="absolute bottom-0 left-0 m-2 rounded-full bg-white/92 px-3 py-1 text-xs font-medium backdrop-blur sm:m-3">
                <span className="mr-1.5 font-mono text-[0.65rem] text-subtle">{String(i + 1).padStart(2, '0')}</span>
                {caption}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

export default function HomePage() {
  useSeo({})
  const { data: rooms } = useAsync(() => propertyService.listRooms(site.primaryPropertySlug), [])
  const fromPrice = rooms ? Math.min(...rooms.map((r) => r.price.amount)) : undefined
  return (
    <>
      <Hero />
      <TrustStrip fromPrice={fromPrice} />
      <LocationsSection fromPrice={fromPrice} />
      <PropertyIntro />
      <RoomsSection />
      <AmenitiesSection />
      <CommunitySection />
      <EventsPreview />
      <PhotoJournal />
      <CTASection
        title={
          <>
            Ready to find <span className="serif-accent text-accent">your Circle?</span>
          </>
        }
        description="Book a bed for tonight or a room for the week. The people you meet here are part of the trip."
        primary={{ label: 'Book your stay', to: routes.bookingSearch }}
        secondary={{ label: 'Explore events', to: routes.events }}
      />
    </>
  )
}
