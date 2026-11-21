import { Compass, HeartHandshake, Leaf, Sparkles } from 'lucide-react'
import { brand } from '@/config/brand'
import { routes } from '@/config/site'
import { media } from '@/data/media'
import { staticDestinations } from '@/services/propertyService'
import { useSeo } from '@/hooks/useSeo'
import { Img } from '@/components/ui/Img'
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Motion'
import { SectionHeading } from '@/components/ui/Typography'
import { coverSizes } from '@/lib/styles'
import { CTASection } from '@/components/sections/Sections'

const values = [
  { icon: HeartHandshake, title: 'People first', text: 'We hire hosts, not receptionists. Everyone on the team is here to help you meet people and enjoy the city.' },
  { icon: Sparkles, title: 'Clean without compromise', text: 'Daily housekeeping, fresh linen for every guest and washrooms we’d use ourselves. A low price shouldn’t mean a dirty room.' },
  { icon: Compass, title: 'Local by default', text: 'Our events and recommendations come from people who live here: the mess that does the best breakfast, the trail that’s quiet on weekdays.' },
  { icon: Leaf, title: 'Light footprint', text: 'Refill stations instead of plastic bottles, linen changed on request rather than by default, and a book-swap shelf. Small things, done every day.' },
]

export default function AboutPage() {
  useSeo({ title: 'About', description: `${brand.name} is a social hostel brand from ${brand.parentBrand}, starting in Coimbatore. Here’s why we built it.`, image: `${media.friendsSunset.src}?w=1200&h=630&fit=crop&q=75` })
  const next = staticDestinations.filter((d) => d.status === 'coming-soon')

  return (
    <>
      <header className="on-dark relative isolate overflow-hidden bg-ink text-white">
        <Img image={media.friendsSunset} priority width={2000} sizes={coverSizes.banner} className="absolute inset-0 -z-10 opacity-55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-ink/20" aria-hidden />
        <div className="container-page flex min-h-[560px] flex-col justify-end pt-[calc(var(--nav-h)+4rem)] pb-16 sm:min-h-[640px]">
          <p className="eyebrow-light">About {brand.name}</p>
          <h1 className="mt-4 max-w-4xl text-5xl leading-[0.95] font-semibold text-white sm:text-7xl lg:text-8xl">
            Travel is better <span className="serif-accent text-accent">in good company.</span>
          </h1>
        </div>
      </header>

      <section className="container-page grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow">Our story</p>
          <h2 className="mt-3 text-4xl leading-tight font-semibold sm:text-5xl">A hostel we wanted to stay in.</h2>
        </Reveal>
        <Reveal delay={0.1} className="space-y-5 text-lg leading-relaxed text-muted">
          <p>
            {brand.name} started with a simple complaint. Budget stays in South India were either clean and lonely or social and run-down. We wanted a place in between: somewhere with a good bed and a hot shower where you’d also end up talking to strangers in the lounge at midnight.
          </p>
          <p>
            Coimbatore was an easy first choice. It sits at the foot of the Nilgiris, it has a growing start-up and student scene, and more travellers pass through every year on their way to the hills. They needed somewhere to stay with other people.
          </p>
          <p>
            {brand.propertyName} is our first house. It has dorms and private rooms, a kitchen and lounge, and a calendar of events run by a team who live in the city. We’re building {brand.parentBrand} so it can grow into more cities without losing that feeling.
          </p>
        </Reveal>
      </section>

      <section className="bg-sand py-20 sm:py-28" aria-labelledby="values-heading">
        <div className="container-page">
          <SectionHeading id="values-heading" eyebrow="What we care about" title="How we run the house" />
          <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="rounded-2xl bg-white p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-accent/15 text-accent-text">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="container-page py-20 sm:py-28" aria-labelledby="numbers-heading">
        <h2 id="numbers-heading" className="sr-only">
          {brand.name} in numbers
        </h2>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-4">
          {[
            ['4', 'Ways to stay, from dorm beds to private rooms'],
            ['30+', 'Board games on the lounge shelf'],
            ['5+', 'Events at the house every week'],
            [String(next.length), 'New cities on the roadmap'],
          ].map(([n, label]) => (
            <div key={label} className="bg-white p-6 sm:p-8">
              <dt className="sr-only">{label}</dt>
              <dd className="font-display text-5xl font-semibold sm:text-6xl">{n}</dd>
              <dd className="mt-2 text-sm text-muted">{label}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-16 grid gap-8 lg:grid-cols-2 lg:items-center">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl">
            <Img image={media.map} width={1000} sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
          <div>
            <p className="eyebrow">What’s next</p>
            <h3 className="mt-3 text-3xl font-semibold sm:text-4xl">Coimbatore is the first stop.</h3>
            <p className="mt-4 text-lg leading-relaxed text-muted">We’re looking at the cities guests ask us about most. These are next on the list:</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {next.map((d) => (
                <li key={d.slug} className="rounded-full border border-line px-4 py-2 font-medium">
                  {d.city} <span className="text-subtle">· {d.state}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CTASection
        title={
          <>
            Come say <span className="serif-accent text-accent">hello.</span>
          </>
        }
        description="Book a bed, come to an open mic, or drop by for a filter coffee."
        primary={{ label: 'Book your stay', to: routes.bookingSearch }}
        secondary={{ label: 'Contact us', to: routes.contact }}
        image={media.dinnerTable}
      />
    </>
  )
}
