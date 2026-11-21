import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarX2 } from 'lucide-react'
import { routes } from '@/config/site'
import { eventCategories } from '@/data/events'
import { media } from '@/data/media'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { cn } from '@/lib/format'
import { eventService, type EventQuery } from '@/services/eventService'
import type { EventCategory } from '@/types'
import { EventCard } from '@/components/cards/EventCard'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/Feedback'
import { Img } from '@/components/ui/Img'
import { Stagger, StaggerItem } from '@/components/ui/Motion'
import { coverSizes } from '@/lib/styles'
import { CTASection } from '@/components/sections/Sections'

const dateFilters = [
  { id: 'any', label: 'Any date' },
  { id: 'week', label: 'Next 7 days' },
  { id: 'weekend', label: 'This weekend' },
  { id: 'month', label: 'Next 30 days' },
] as const
type DateFilter = (typeof dateFilters)[number]['id']

function dateRange(filter: DateFilter): Pick<EventQuery, 'from' | 'to'> {
  const now = new Date()
  const end = (days: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() + days)
    d.setHours(23, 59, 59, 999)
    return d.toISOString()
  }
  if (filter === 'week') return { to: end(7) }
  if (filter === 'month') return { to: end(30) }
  if (filter === 'weekend') {
    const day = now.getDay() // 0 Sun … 6 Sat
    const toSat = day === 0 ? -1 : 6 - day
    const sat = new Date(now)
    sat.setDate(now.getDate() + toSat)
    sat.setHours(0, 0, 0, 0)
    return { from: (day === 0 || day === 6 ? now : sat).toISOString(), to: end(day === 0 ? 0 : 7 - day) }
  }
  return {}
}

export default function EventsPage() {
  const [params, setParams] = useSearchParams()
  const category = (params.get('category') ?? 'all') as EventCategory | 'all'
  const when = (params.get('when') === 'past' ? 'past' : 'upcoming') as EventQuery['when']
  const date = (params.get('date') ?? 'any') as DateFilter

  useSeo({ title: 'Events', description: 'Open mics, city walks, game nights and community workshops at Circle One Coimbatore. Most events are free for guests and open to the city.', image: `${media.joinEvents.src}?w=1200&h=630&fit=crop&q=75` })

  const query = useMemo<EventQuery>(() => ({ when, category: category === 'all' ? undefined : category, ...(when === 'upcoming' ? dateRange(date) : {}) }), [when, category, date])
  const { data, loading, error, reload } = useAsync(() => eventService.listEvents(query), [JSON.stringify(query)])

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v && v !== 'all' && v !== 'any' && v !== 'upcoming' ? next.set(k, v) : next.delete(k)))
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <header className="on-dark relative isolate overflow-hidden bg-ink text-white">
        <Img image={media.joinEvents} priority width={2000} sizes={coverSizes.banner} className="absolute inset-0 -z-10 opacity-50" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/30" aria-hidden />
        <div className="container-page pt-[calc(var(--nav-h)+4rem)] pb-14 sm:pt-[calc(var(--nav-h)+6rem)] sm:pb-20">
          <p className="eyebrow-light">Events at Circle One</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-[0.95] font-semibold text-white sm:text-7xl">
            Something’s on <span className="serif-accent text-accent">most nights.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">
            Open mics, game nights, walks through the old town and long dinners at one table. Come for one and you’ll probably stay for a few more.
          </p>
        </div>
      </header>

      <section className="container-page py-10 sm:py-14" aria-label="Event listings">
        <div className="flex flex-col gap-5 border-b border-line pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-1 rounded-full bg-sand p-1" role="tablist" aria-label="Event time">
            {(['upcoming', 'past'] as const).map((w) => (
              <button
                key={w}
                type="button"
                role="tab"
                aria-selected={when === w}
                onClick={() => update({ when: w, date: '' })}
                className={cn('flex-1 rounded-full px-5 py-2 text-sm font-semibold capitalize transition-colors sm:flex-none', when === w ? 'bg-white shadow-soft' : 'text-muted hover:text-ink')}
              >
                {w === 'upcoming' ? 'Upcoming' : 'Past events'}
              </button>
            ))}
          </div>
          {when === 'upcoming' && (
            <label className="flex items-center gap-2 text-sm">
              <span className="font-medium text-muted">When</span>
              <select value={date} onChange={(e) => update({ date: e.target.value })} className="h-10 rounded-full border border-line bg-white px-4 pr-8 text-sm font-medium outline-none focus:border-ink">
                {dateFilters.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by category">
          {eventCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => update({ category: c.id })}
              aria-pressed={category === c.id}
              className={cn('shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors', category === c.id ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink/40')}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="mt-10" aria-live="polite" aria-busy={loading}>
          {loading ? (
            <LoadingState variant="cards" label="Loading events" />
          ) : error ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : !data?.length ? (
            <EmptyState
              icon={<CalendarX2 className="size-5" aria-hidden />}
              title={when === 'upcoming' ? 'Nothing scheduled for that filter yet' : 'No past events in this category'}
              description="Try a different category or date. New events are added every week."
              action={
                <button type="button" className="font-semibold underline underline-offset-4" onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </button>
              }
            />
          ) : (
            <Stagger key={JSON.stringify(query)} className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.map((e) => (
                <StaggerItem key={e.id}>
                  <EventCard event={e} past={when === 'past'} headingLevel="h2" />
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </section>

      <CTASection
        title={
          <>
            Stay in the house, <span className="serif-accent text-accent">get in free.</span>
          </>
        }
        description="Most events are free for in-house guests. Book a bed and you’re on the list."
        primary={{ label: 'Book your stay', to: routes.bookingSearch }}
        secondary={{ label: 'See the property', to: routes.property() }}
        image={media.dinnerLights}
      />
    </>
  )
}
