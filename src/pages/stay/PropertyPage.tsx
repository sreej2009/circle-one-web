import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Check, Clock, MapPin, Share2 } from 'lucide-react'
import { brand } from '@/config/brand'
import { env } from '@/config/env'
import { routes } from '@/config/site'
import { getAmenities } from '@/data/amenities'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { useActiveSection } from '@/hooks/useUi'
import { eventService } from '@/services/eventService'
import { propertyService } from '@/services/propertyService'
import type { Property, Room } from '@/types'
import { MobileBookingBar } from '@/components/booking/MobileBookingBar'
import { SearchBar } from '@/components/booking/SearchBar'
import { EventCard } from '@/components/cards/EventCard'
import { RoomCard } from '@/components/cards/RoomCard'
import { ImageGallery } from '@/components/media/ImageGallery'
import { Accordion } from '@/components/ui/Accordion'
import { AmenityItem } from '@/components/ui/AmenityItem'
import { Button } from '@/components/ui/Button'
import { LoadingState } from '@/components/ui/Feedback'
import { Drawer } from '@/components/ui/Modal'
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Motion'
import { Breadcrumb, SectionHeading } from '@/components/ui/Typography'
import { CommunitySection, CTASection, LocationSection, ViewAllLink } from '@/components/sections/Sections'
import { cn, formatPrice } from '@/lib/format'
import { carousel } from '@/lib/styles'
import NotFoundPage from '../NotFoundPage'

const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'rules', label: 'House rules' },
  { id: 'location', label: 'Location' },
  { id: 'faq', label: 'FAQ' },
]
const sectionIds = sections.map((s) => s.id)

function hostelJsonLd(p: Property, rooms: Room[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Hostel',
    name: p.name,
    description: p.shortDescription,
    url: `${env.siteUrl}${routes.property(p.slug)}`,
    image: p.images.map((i) => i.src),
    address: { '@type': 'PostalAddress', streetAddress: p.address.line1, addressLocality: p.address.city, addressRegion: p.address.state, postalCode: p.address.pincode, addressCountry: 'IN' },
    geo: { '@type': 'GeoCoordinates', latitude: p.geo.lat, longitude: p.geo.lng },
    telephone: p.contact.phone,
    checkinTime: p.checkInTime,
    checkoutTime: p.checkOutTime,
    priceRange: rooms.length ? `₹${Math.min(...rooms.map((r) => r.price.amount))}–₹${Math.max(...rooms.map((r) => r.price.amount))}` : undefined,
    amenityFeature: getAmenities(p.amenities).map((a) => ({ '@type': 'LocationFeatureSpecification', name: a.label, value: true })),
  }
}

export default function PropertyPage() {
  const { propertySlug = '' } = useParams()
  const toast = useToast()
  const [bookOpen, setBookOpen] = useState(false)
  const { data, loading } = useAsync(async () => {
    const [property, rooms, events] = await Promise.all([
      propertyService.getProperty(propertySlug),
      propertyService.listRooms(propertySlug),
      eventService.listEvents({ when: 'upcoming', limit: 3 }),
    ])
    return { property, rooms, events }
  }, [propertySlug])

  const property = data?.property
  useSeo({
    title: property?.name ?? 'Stay',
    description: property ? `${property.shortDescription} Book dorm beds and private rooms at ${property.name}.` : undefined,
    image: property ? `${property.images[0].src}?w=1200&h=630&fit=crop&q=75` : undefined,
    jsonLd: property && data ? hostelJsonLd(property, data.rooms) : undefined,
  })

  const activeSection = useActiveSection(sectionIds, !loading && !!property)
  const tabsRef = useRef<HTMLDivElement>(null)
  // Keep the current tab in view on phones, where the tab row scrolls sideways.
  useEffect(() => {
    const tab = tabsRef.current?.querySelector<HTMLElement>('[aria-current]')
    if (tab) tabsRef.current?.scrollTo({ left: tab.offsetLeft - 16, behavior: 'smooth' })
  }, [activeSection])

  if (loading) return <LoadingState label="Loading property" className="pt-[var(--nav-h)]" />
  if (!property || !data) return <NotFoundPage title="We’re not there yet" message="This Circle One location isn’t open yet. Coimbatore is taking bookings now." />

  const { rooms, events } = data
  const fromPrice = Math.min(...rooms.map((r) => r.price.amount))

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: property.name, url })
      else {
        await navigator.clipboard.writeText(url)
        toast({ tone: 'success', title: 'Link copied' })
      }
    } catch {
      /* user dismissed share sheet */
    }
  }

  return (
    <div className="pb-24 md:pb-0">
      <div className="container-page pt-[calc(var(--nav-h)+1.25rem)]">
        <Breadcrumb items={[{ label: 'Home', to: routes.home }, { label: 'Locations', to: routes.locations }, { label: property.city }]} />
        <div className="mt-4 mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-4xl leading-none font-semibold sm:text-5xl lg:text-6xl">{property.name}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.95rem]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-accent-text" aria-hidden /> {property.city}, {property.state}
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted">
                <Clock className="size-4" aria-hidden /> Check-in {property.checkInTime} · Check-out {property.checkOutTime}
              </span>
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={share} iconLeft={<Share2 className="size-4" aria-hidden />} className="self-start sm:self-auto">
            Share
          </Button>
        </div>
        <ImageGallery images={property.images} title={property.name} priority />
      </div>

      {/* In-page navigation */}
      <nav aria-label="Property sections" className="sticky top-[var(--nav-h)] z-30 mt-8 border-b border-line bg-white/95 backdrop-blur">
        <div ref={tabsRef} className="container-page no-scrollbar flex gap-1 overflow-x-auto">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={activeSection === s.id ? 'location' : undefined}
              className={cn('shrink-0 border-b-2 px-3 py-3.5 text-sm font-medium transition-colors', activeSection === s.id ? 'border-accent text-ink' : 'border-transparent text-muted hover:border-ink/30 hover:text-ink')}
            >
              {s.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16 lg:py-16">
        <div className="min-w-0 space-y-20 [&>section]:scroll-mt-14">
          <section id="overview" aria-labelledby="overview-heading">
            <p className="eyebrow">About the property</p>
            <h2 id="overview-heading" className="mt-3 text-3xl leading-tight font-semibold sm:text-4xl">
              {property.headline}
            </h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
              {property.description.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            <ul className="mt-10 grid gap-4 sm:grid-cols-3">
              {property.highlights.map((h, i) => (
                <li key={h.title} className="rounded-2xl bg-sand p-5">
                  <span className="font-mono text-xs text-subtle">0{i + 1}</span>
                  <p className="mt-2 font-semibold">{h.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{h.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="rooms" aria-labelledby="rooms-heading">
            <SectionHeading id="rooms-heading" eyebrow="Room options" title="Pick a bed, or a whole room" action={<ViewAllLink to={routes.rooms(property.slug)}>Compare rooms</ViewAllLink>} className="[&_h2]:text-3xl sm:[&_h2]:text-4xl" />
            <Stagger className="mt-8 grid gap-5 sm:grid-cols-2">
              {rooms.map((room) => (
                <StaggerItem key={room.id}>
                  <RoomCard room={room} />
                </StaggerItem>
              ))}
            </Stagger>
          </section>

          <section id="amenities" aria-labelledby="amenities-heading">
            <SectionHeading id="amenities-heading" eyebrow="Amenities" title="What’s included" className="[&_h2]:text-3xl sm:[&_h2]:text-4xl" />
            <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {getAmenities(property.amenities).map((a) => (
                <li key={a.id}>
                  <AmenityItem amenity={a} />
                </li>
              ))}
            </ul>
          </section>

          <section id="rules" aria-labelledby="rules-heading">
            <SectionHeading id="rules-heading" eyebrow="Good to know" title="House rules" className="[&_h2]:text-3xl sm:[&_h2]:text-4xl" />
            <ul className="mt-8 grid gap-3">
              {property.houseRules.map((rule) => (
                <li key={rule} className="flex gap-3 rounded-xl border border-line p-4 text-[0.95rem] leading-relaxed">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden />
                  {rule}
                </li>
              ))}
            </ul>
          </section>

          <section id="location" aria-labelledby="location-heading">
            <SectionHeading id="location-heading" eyebrow="Location" title="Where you’ll be" className="[&_h2]:text-3xl sm:[&_h2]:text-4xl" />
            <div className="mt-8">
              <LocationSection property={property} />
            </div>
          </section>
        </div>

        {/* Desktop booking card */}
        <aside className="hidden lg:block" aria-label="Check availability">
          <div className="sticky top-[calc(var(--nav-h)+4.5rem)] rounded-2xl border border-line bg-white p-6 shadow-soft">
            <p className="text-sm text-muted">Beds from</p>
            <p className="font-display text-3xl font-semibold">
              {formatPrice(fromPrice)} <span className="font-sans text-base font-normal text-muted">/ night</span>
            </p>
            <SearchBar variant="inline" layout="stack" hideLocation initial={{ location: property.slug }} submitLabel="Check availability" className="mt-5" />
            <ul className="mt-5 space-y-2 text-sm text-muted">
              <li className="flex items-center gap-2">
                <Check className="size-4 text-success" aria-hidden /> Free cancellation up to 72h before
              </li>
              <li className="flex items-center gap-2">
                <Check className="size-4 text-success" aria-hidden /> Pay securely by UPI, card or net banking
              </li>
              <li className="flex items-center gap-2">
                <Check className="size-4 text-success" aria-hidden /> Instant confirmation
              </li>
            </ul>
          </div>
        </aside>
      </div>

      <CommunitySection tone="light" />

      {events.length > 0 && (
        <section className="container-page py-20 sm:py-24" aria-labelledby="property-events">
          <Reveal>
            <SectionHeading id="property-events" eyebrow="This week" title="Happening at the house" action={<ViewAllLink to={routes.events}>All events</ViewAllLink>} />
          </Reveal>
          <Stagger className={`mt-10 ${carousel.track} sm:grid-cols-2 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-3`}>
            {events.map((e) => (
              <StaggerItem key={e.id} className={carousel.item}>
                <EventCard event={e} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      <section id="faq" className="border-t border-line bg-sand/50 py-20 sm:py-24" aria-labelledby="faq-heading">
        <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[0.8fr_1.5fr]">
          <SectionHeading id="faq-heading" className="lg:sticky lg:top-[calc(var(--nav-h)+5rem)] lg:self-start" eyebrow="FAQ" title="Questions, answered" description={<>Something else? WhatsApp the front desk at {brand.supportPhone}.</>} />
          <Accordion items={property.faqs} />
        </div>
      </section>

      <CTASection
        title={
          <>
            Your bunk is <span className="serif-accent text-accent">waiting.</span>
          </>
        }
        description={`Beds from ${formatPrice(fromPrice)} a night, with free cancellation up to 72 hours before check-in.`}
        primary={{ label: 'Book your stay', to: `${routes.bookingSearch}?location=${property.slug}` }}
        secondary={{ label: 'See rooms', to: routes.rooms(property.slug) }}
        image={property.images[1]}
      />

      <MobileBookingBar price={fromPrice} caption="Free cancellation up to 72h" action={<Button onClick={() => setBookOpen(true)}>Book your stay</Button>} />
      <Drawer side="bottom" open={bookOpen} onClose={() => setBookOpen(false)} title="Book your stay" description={property.name}>
        <SearchBar variant="inline" layout="stack" hideLocation initial={{ location: property.slug }} submitLabel="Check availability" />
      </Drawer>
    </div>
  )
}
