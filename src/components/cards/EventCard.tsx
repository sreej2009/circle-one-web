import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock, MapPin } from 'lucide-react'
import { routes } from '@/config/site'
import { formatTime } from '@/lib/dates'
import { capitalize, cn, formatPrice } from '@/lib/format'
import type { CircleEvent } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Img } from '@/components/ui/Img'

const monthFmt = new Intl.DateTimeFormat('en-IN', { month: 'short' })
const weekdayFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short' })

export function DateBlock({ iso, className }: { iso: string; className?: string }) {
  const d = new Date(iso)
  return (
    <div className={cn('flex w-14 flex-col items-center rounded-xl bg-white py-1.5 text-ink shadow-soft', className)} aria-hidden>
      <span className="text-[0.65rem] font-bold tracking-wider text-accent-text uppercase">{monthFmt.format(d)}</span>
      <span className="font-display text-2xl leading-none font-semibold">{d.getDate()}</span>
      <span className="text-[0.65rem] font-medium text-muted">{weekdayFmt.format(d)}</span>
    </div>
  )
}

export function EventCard({ event, past = false, headingLevel = 'h3' }: { event: CircleEvent; past?: boolean; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel
  const fullDate = new Date(event.startsAt).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
        <Img
          image={event.image}
          aspect={4 / 3}
          width={720}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className={cn('transition-transform duration-700 group-hover:scale-[1.04]', past && 'grayscale-[60%]')}
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <DateBlock iso={event.startsAt} />
          <Badge tone="light">{capitalize(event.category)}</Badge>
        </div>
        {!past && event.spotsLeft > 0 && event.spotsLeft <= 6 && (
          <Badge tone="accent" className="absolute bottom-3 left-3">
            Only {event.spotsLeft} spots left
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="sr-only">{fullDate}</p>
        <H className="text-xl leading-snug font-semibold">
          <Link to={routes.event(event.id)} className="after:absolute after:inset-0 focus-visible:outline-none">
            {event.title}
          </Link>
        </H>
        <ul className="mt-2 space-y-1 text-sm text-muted">
          <li className="flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0" aria-hidden /> {formatTime(event.startsAt)} – {formatTime(event.endsAt)}
          </li>
          <li className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0" aria-hidden /> <span className="truncate">{event.venue.name}</span>
          </li>
        </ul>
        <p className="mt-3 line-clamp-2 text-[0.95rem] leading-relaxed text-ink/80">{event.summary}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-sm font-semibold">{past ? 'Past event' : event.price === 0 ? 'Free' : formatPrice(event.price)}</span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold underline decoration-ink/20 underline-offset-4 transition-colors group-hover:decoration-accent" aria-hidden>
            View event <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </article>
  )
}
