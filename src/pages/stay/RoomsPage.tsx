import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, Minus } from 'lucide-react'
import { routes } from '@/config/site'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { cn, formatPrice } from '@/lib/format'
import { perUnitLabel } from '@/lib/pricing'
import { propertyService } from '@/services/propertyService'
import type { Room } from '@/types'
import { RoomCard } from '@/components/cards/RoomCard'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState, LoadingState } from '@/components/ui/Feedback'
import { Stagger, StaggerItem } from '@/components/ui/Motion'
import { Breadcrumb, SectionHeading } from '@/components/ui/Typography'
import NotFoundPage from '../NotFoundPage'

const filters: { id: string; label: string; test: (r: Room) => boolean }[] = [
  { id: 'all', label: 'All rooms', test: () => true },
  { id: 'dorm', label: 'Dorm beds', test: (r) => r.type === 'dorm' },
  { id: 'private', label: 'Private', test: (r) => r.type === 'private' },
  { id: 'female', label: 'Women only', test: (r) => r.gender === 'female' },
  { id: 'ac', label: 'AC', test: (r) => r.ac },
]

const compareRows: { label: string; value: (r: Room) => string | boolean }[] = [
  { label: 'Booked per', value: (r) => (r.bookingUnit === 'bed' ? 'Bed' : 'Room') },
  { label: 'Capacity', value: (r) => (r.type === 'dorm' ? `${r.capacity} beds` : `Up to ${r.capacity} guests`) },
  { label: 'Who can stay', value: (r) => (r.gender === 'female' ? 'Women only' : 'Everyone') },
  { label: 'Air conditioning', value: (r) => r.ac },
  { label: 'Attached washroom', value: (r) => r.amenities.includes('attached-washroom') },
  { label: 'Personal locker', value: (r) => r.amenities.includes('lockers') },
  { label: 'Privacy curtain', value: (r) => r.amenities.includes('privacy-curtains') },
  { label: 'Work desk', value: (r) => r.amenities.includes('work-desk') },
  { label: 'Bed', value: (r) => r.bedType },
]

export default function RoomsPage() {
  const { propertySlug = '' } = useParams()
  const [filter, setFilter] = useState('all')
  const { data, loading } = useAsync(async () => {
    const [property, rooms] = await Promise.all([propertyService.getProperty(propertySlug), propertyService.listRooms(propertySlug)])
    return { property, rooms }
  }, [propertySlug])

  useSeo({ title: data?.property ? `Rooms & dorms · ${data.property.name}` : 'Rooms', description: 'Compare 8-bed mixed dorms (AC and non-AC), a 6-bed female dorm and private rooms at Circle One Coimbatore.' })

  const active = filters.find((f) => f.id === filter)!
  const visible = useMemo(() => data?.rooms.filter(active.test) ?? [], [data, active])

  if (loading) return <LoadingState label="Loading rooms" className="pt-[var(--nav-h)]" />
  if (!data?.property) return <NotFoundPage />
  const { property, rooms } = data

  return (
    <>
      <header className="border-b border-line bg-sand/60 pt-[calc(var(--nav-h)+1.5rem)] pb-12">
        <div className="container-page">
          <Breadcrumb items={[{ label: 'Home', to: routes.home }, { label: property.city, to: routes.property(property.slug) }, { label: 'Rooms' }]} />
          <SectionHeading as="h1" className="mt-6" eyebrow={property.name} title="Rooms & dorms" description="Every room has fresh linen, Wi-Fi and a washroom close by. Dorms are priced per bed and private rooms per room." />
        </div>
      </header>

      <div className="container-page py-12">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Filter rooms">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={cn('shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors', filter === f.id ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink/40')}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {visible.length ? (
            <Stagger key={filter} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visible.map((room) => (
                <StaggerItem key={room.id}>
                  <RoomCard room={room} headingLevel="h2" />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <EmptyState title="No rooms match that filter" action={<button className="font-semibold underline" onClick={() => setFilter('all')}>Show all rooms</button>} />
          )}
        </div>

        <section className="mt-20" aria-labelledby="compare-heading">
          <h2 id="compare-heading" className="text-3xl font-semibold sm:text-4xl">
            Compare at a glance
          </h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Room comparison</caption>
              <thead className="bg-sand">
                <tr>
                  <th scope="col" className="w-44 p-4 font-semibold">
                    &nbsp;
                  </th>
                  {rooms.map((r) => (
                    <th key={r.id} scope="col" className="p-4 align-bottom font-semibold">
                      <Link to={routes.room(r.id, r.propertySlug)} className="hover:underline">
                        {r.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {compareRows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="p-4 font-medium text-muted">
                      {row.label}
                    </th>
                    {rooms.map((r) => {
                      const v = row.value(r)
                      return (
                        <td key={r.id} className="p-4">
                          {typeof v === 'boolean' ? (
                            v ? (
                              <Check className="size-4 text-success" aria-label="Yes" />
                            ) : (
                              <Minus className="size-4 text-subtle" aria-label="No" />
                            )
                          ) : (
                            v
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
                <tr className="bg-sand/40">
                  <th scope="row" className="p-4 font-medium text-muted">
                    Price from
                  </th>
                  {rooms.map((r) => (
                    <td key={r.id} className="p-4">
                      <span className="font-display text-lg font-semibold">{formatPrice(r.price.amount)}</span>
                      <span className="block text-xs text-muted">{perUnitLabel(r.bookingUnit)}</span>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-8 flex justify-center">
            <ButtonLink to={`${routes.bookingSearch}?location=${property.slug}`} size="lg">
              Check availability
            </ButtonLink>
          </div>
        </section>
      </div>
    </>
  )
}
