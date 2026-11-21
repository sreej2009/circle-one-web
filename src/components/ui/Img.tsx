import { useState, type ImgHTMLAttributes } from 'react'
import { buildSrcSet, buildUrl } from '@/lib/images'
import { cn } from '@/lib/format'
import type { ImageAsset } from '@/types'

interface ImgProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'srcSet'> {
  image: ImageAsset
  /** width / height. Used for cropping variants and to reserve layout space. */
  aspect?: number
  /** Width hint for the default `src`. */
  width?: number
  sizes?: string
  priority?: boolean
  /** Decorative images get empty alt text. */
  decorative?: boolean
}

/**
 * Responsive, lazy-loaded image with a soft fade-in. Fills its container
 * (`object-cover`); give the wrapper the size/aspect you want.
 */
export function Img({ image, aspect, width = 960, sizes = '100vw', priority, decorative, className, ...rest }: ImgProps) {
  const [loaded, setLoaded] = useState(false)
  return (
    <img
      src={buildUrl(image.src, { w: width, h: aspect ? Math.round(width / aspect) : undefined })}
      srcSet={buildSrcSet(image.src, aspect)}
      sizes={sizes}
      alt={decorative ? '' : image.alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      onLoad={() => setLoaded(true)}
      className={cn('size-full bg-sand-deep object-cover transition-opacity duration-500', loaded || priority ? 'opacity-100' : 'opacity-0', className)}
      {...rest}
    />
  )
}
