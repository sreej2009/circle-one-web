/**
 * Responsive image helpers. Unsplash/imgix URLs accept sizing params, so we
 * generate srcset variants; any other CDN URL is used as-is. When real
 * property photography moves to a CDN (Cloudinary/imgix/S3+CloudFront),
 * adapt `buildUrl` here — components don't change.
 */
const RESIZABLE = /images\.unsplash\.com|imgix\.net/

export interface ImgOptions {
  w: number
  h?: number
  q?: number
}

export function buildUrl(src: string, { w, h, q = 70 }: ImgOptions): string {
  if (!RESIZABLE.test(src)) return src
  const url = new URL(src)
  url.searchParams.set('auto', 'format')
  url.searchParams.set('fit', 'crop')
  url.searchParams.set('w', String(w))
  if (h) url.searchParams.set('h', String(h))
  else url.searchParams.delete('h')
  url.searchParams.set('q', String(q))
  return url.toString()
}

const WIDTHS = [400, 640, 960, 1280, 1600, 2000]

export function buildSrcSet(src: string, aspect?: number, maxWidth = 2000): string | undefined {
  if (!RESIZABLE.test(src)) return undefined
  return WIDTHS.filter((w) => w <= maxWidth)
    .map((w) => `${buildUrl(src, { w, h: aspect ? Math.round(w / aspect) : undefined })} ${w}w`)
    .join(', ')
}

export const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`
