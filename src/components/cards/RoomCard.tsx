import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { routes } from '@/config/site'
import { formatPrice } from '@/lib/format'
import { roomFacts } from '@/lib/rooms'
import type { Room } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Img } from '@/components/ui/Img'

/**
 * Scannable room card: photo, name, one meta line, price and a CTA.
 * Full amenities live on the room details page.
 */
export function RoomCard({ room, headingLevel = 'h3' }: { room: Room; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel
  const unit = room.bookingUnit === 'bed' ? 'bed' : 'room'
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
        <Img image={room.images[0]} aspect={4 / 3} width={720} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 85vw" className="transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        {room.badge && (
          <Badge tone={room.gender === 'female' ? 'dark' : 'light'} className="absolute top-3 left-3">
            {room.badge}
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <H className="text-lg leading-snug font-semibold sm:text-xl">
          <Link to={routes.room(room.id, room.propertySlug)} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
            {room.name}
          </Link>
        </H>
        <p className="mt-1 text-sm text-muted">{roomFacts(room).join(' · ')}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="text-sm text-muted">
            From <span className="font-display text-xl font-semibold text-ink">{formatPrice(room.price.amount)}</span> / {unit}
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-semibold underline decoration-ink/20 underline-offset-4 transition-colors group-hover:decoration-accent" aria-hidden>
            View room <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  )
}
