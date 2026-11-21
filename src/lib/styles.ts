import { cn } from './format'

/**
 * Shared layout recipes. On phones, card rows become swipeable snap
 * carousels (peeking the next card); from `sm` up they are regular grids.
 */
export const carousel = {
  track: 'no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:snap-none sm:overflow-visible sm:px-0 sm:pb-0',
  item: 'w-[82%] max-w-[340px] shrink-0 snap-start sm:w-auto sm:max-w-none',
} as const

/**
 * `sizes` for full-bleed `object-cover` backgrounds. Tall mobile containers
 * crop a landscape photo, so the rendered image is wider than the viewport.
 */
export const coverSizes = {
  hero: '(max-width: 640px) 320vw, (max-width: 1024px) 180vw, 100vw',
  banner: '(max-width: 640px) 220vw, (max-width: 1024px) 130vw, 100vw',
} as const

/** Clickable area of one search-bar segment (location, dates, guests). */
export const segmentButton = (open: boolean) =>
  cn('flex min-h-14 w-full min-w-0 items-center rounded-xl px-3 py-2 text-left transition-colors md:px-4', open ? 'bg-sand' : 'hover:bg-sand/70')
