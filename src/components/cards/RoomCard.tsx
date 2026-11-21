import { Link } from 'react-router-dom'
import { ArrowRight, BedDouble, Fan, Snowflake, Users } from 'lucide-react'
import { routes } from '@/config/site'
import { getAmenities } from '@/data/amenities'
import { formatPrice } from '@/lib/format'
import { perUnitLabel } from '@/lib/pricing'
import type { Room } from '@/types'
import { roomFacts } from '@/lib/rooms'
import { Badge } from '@/components/ui/Badge'
import { Img } from '@/components/ui/Img'
import { AmenityItem } from '@/components/ui/AmenityItem'

export function RoomCard({ room, headingLevel = 'h3' }: { room: Room; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel
  const featured = getAmenities(room.amenities.filter((a) => a !== 'air-conditioning' && a !== 'fan')).slice(0, 3)
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-ink/20 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Img image={room.images[0]} aspect={4 / 3} width={720} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.04]" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge tone="light" icon={room.ac ? <Snowflake className="size-3" aria-hidden /> : <Fan className="size-3" aria-hidden />}>
            {room.ac ? 'AC' : 'Non-AC'}
          </Badge>
          {room.badge && <Badge tone={room.gender === 'female' ? 'dark' : 'accent'}>{room.badge}</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <H className="text-xl leading-snug font-semibold">
          <Link to={routes.room(room.id, room.propertySlug)} className="after:absolute after:inset-0 focus-visible:outline-none">
            {room.name}
          </Link>
        </H>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1">
            {room.type === 'dorm' ? <Users className="size-3.5" aria-hidden /> : <BedDouble className="size-3.5" aria-hidden />}
            {roomFacts(room).slice(0, 2).join(' · ')}
          </span>
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {featured.map((a) => (
            <AmenityItem key={a.id} amenity={a} variant="chip" />
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-6">
          <p className="leading-tight">
            <span className="block text-xs text-muted">From</span>
            <span className="font-display text-2xl font-semibold">{formatPrice(room.price.amount)}</span>
            <span className="block text-xs text-muted">{perUnitLabel(room.bookingUnit)}</span>
          </p>
          <span className="relative inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-semibold text-white transition-colors group-hover:bg-accent group-hover:text-ink" aria-hidden>
            View room <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </article>
  )
}
