/**
 * Brand configuration — the single source of truth for naming, logo and colour.
 *
 * Rebranding (e.g. to "C1 Nest", "C1 Hostels", "House of Commons" or
 * "House of Circle One") should only require editing this file and, if a
 * new logo file is supplied, dropping it in /public and pointing `logo.src` at it.
 * Components never hardcode the brand name, colours or logo.
 */

export interface BrandColors {
  /** Primary action colour (Book Now, Search, active states). */
  accent: string
  /** Secondary, hotter accent used sparingly for highlights. */
  accentStrong: string
  /** Darker accent tone that passes WCAG AA as text on white. */
  accentText: string
  /** Main text / dark surfaces. */
  ink: string
  /** Page background. */
  paper: string
}

export interface BrandLogo {
  /**
   * `mark` renders the built-in SVG circle mark + wordmark.
   * `image` renders `src` (and `srcOnDark` on dark backgrounds).
   */
  type: 'mark' | 'image'
  src?: string
  srcOnDark?: string
  /** Text shown next to the mark when `type` is `mark`. */
  wordmark: string
  alt: string
}

export interface BrandConfig {
  name: string
  shortName: string
  parentBrand: string
  legalEntity: string
  domain: string
  tagline: string
  /** Three-beat hero line, rendered with the last word in the accent serif. */
  heroLine: [string, string, string]
  description: string
  colors: BrandColors
  logo: BrandLogo
  /** The flagship / currently-active property. */
  propertyName: string
  social: { label: string; href: string; handle: string }[]
  supportEmail: string
  supportPhone: string
  whatsapp: string
  /** Short address line shown in the footer. */
  addressLine: string
}

export const brand: BrandConfig = {
  name: 'Circle One',
  shortName: 'Circle One',
  parentBrand: 'Circle One Hospitality',
  legalEntity: 'Circle One Hospitality (legal entity name to be confirmed)',
  domain: 'circleone.in',
  tagline: 'Stay. Meet. Explore.',
  heroLine: ['Stay.', 'Meet.', 'Explore.'],
  description:
    'Circle One is a social hostel for travellers, students and remote workers: comfortable beds, good common spaces, and people worth meeting.',
  colors: {
    accent: '#F97316',
    accentStrong: '#FF5722',
    accentText: '#C2410C',
    ink: '#111111',
    paper: '#FFFFFF',
  },
  // Official C1 logo. Web versions in /public/brand are derived from the supplied
  // public/IMG_8278.JPG.jpeg (transparent background; white-outline variant for dark surfaces).
  logo: {
    type: 'image',
    src: `${import.meta.env.BASE_URL}brand/c1-logo.png`,
    srcOnDark: `${import.meta.env.BASE_URL}brand/c1-logo-on-dark.png`,
    wordmark: 'circle one',
    alt: 'Circle One',
  },
  propertyName: 'Circle One Coimbatore',
  // Placeholder handles — replace with live profiles before launch.
  social: [
    { label: 'Instagram', href: 'https://instagram.com/', handle: '@circleone.in' },
    { label: 'YouTube', href: 'https://youtube.com/', handle: 'Circle One' },
    { label: 'LinkedIn', href: 'https://linkedin.com/', handle: 'Circle One Hospitality' },
  ],
  supportEmail: 'hello@circleone.in',
  // Placeholder number — replace with the property's front-desk line.
  supportPhone: '+91 90000 00000',
  whatsapp: '919000000000',
  addressLine: 'Race Course, Coimbatore, Tamil Nadu', // PLACEHOLDER — confirm
}

/** Push brand colours into CSS custom properties consumed by the Tailwind theme. */
export function applyBrandTheme(config: BrandConfig = brand): void {
  const root = document.documentElement
  root.style.setProperty('--brand-accent', config.colors.accent)
  root.style.setProperty('--brand-accent-strong', config.colors.accentStrong)
  root.style.setProperty('--brand-accent-text', config.colors.accentText)
  root.style.setProperty('--brand-ink', config.colors.ink)
  root.style.setProperty('--brand-paper', config.colors.paper)
}
