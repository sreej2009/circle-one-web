import {
  Bath,
  BedDouble,
  ChefHat,
  Droplets,
  Fan,
  Lamp,
  Laptop,
  Lock,
  PanelsTopLeft,
  Plug,
  Shield,
  ShieldCheck,
  Shirt,
  Snowflake,
  Sofa,
  Sparkles,
  Users,
  Wifi,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/format'
import type { Amenity } from '@/types'

/** Maps data-layer icon keys to icons, so amenity data stays framework-agnostic. */
const iconMap: Record<string, LucideIcon> = {
  wifi: Wifi,
  lock: Lock,
  lamp: Lamp,
  bath: Bath,
  snowflake: Snowflake,
  sofa: Sofa,
  users: Users,
  plug: Plug,
  bed: BedDouble,
  droplets: Droplets,
  sparkles: Sparkles,
  shield: Shield,
  shieldCheck: ShieldCheck,
  laptop: Laptop,
  chef: ChefHat,
  fan: Fan,
  curtains: PanelsTopLeft,
  shirt: Shirt,
}

export function AmenityIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = iconMap[icon] ?? Sparkles
  return <Icon className={cn('size-5', className)} strokeWidth={1.75} aria-hidden />
}

export function AmenityItem({ amenity, variant = 'row', tone = 'dark' }: { amenity: Amenity; variant?: 'row' | 'tile' | 'chip' | 'compact'; tone?: 'dark' | 'light' }) {
  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-3">
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', tone === 'light' ? 'bg-white/10 text-white' : 'bg-sand text-ink')}>
          <AmenityIcon icon={amenity.icon} className="size-[18px]" />
        </span>
        <span className="text-[0.95rem] font-medium">{amenity.label}</span>
      </div>
    )
  }
  if (variant === 'chip') {
    return (
      <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium', tone === 'light' ? 'border-white/25 text-white' : 'border-line text-muted')}>
        <AmenityIcon icon={amenity.icon} className="size-3.5" />
        {amenity.label}
      </span>
    )
  }
  if (variant === 'tile') {
    return (
      <div className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-ink/25 sm:gap-4 sm:p-5">
        <span className="grid size-11 place-items-center rounded-xl bg-sand text-ink transition-colors group-hover:bg-accent">
          <AmenityIcon icon={amenity.icon} />
        </span>
        <div>
          <p className="font-semibold">{amenity.label}</p>
          <p className="mt-1 text-[0.8rem] leading-relaxed text-muted sm:text-sm">{amenity.description}</p>
        </div>
      </div>
    )
  }
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-sand">
        <AmenityIcon icon={amenity.icon} className="size-[18px]" />
      </span>
      <div className="min-w-0">
        <p className="text-[0.95rem] font-medium">{amenity.label}</p>
        <p className="text-sm text-muted">{amenity.description}</p>
      </div>
    </div>
  )
}
