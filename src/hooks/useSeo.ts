import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { brand } from '@/config/brand'
import { env } from '@/config/env'
import { site } from '@/config/site'

export interface SeoOptions {
  /** Page title without brand suffix; omit for the default homepage title. */
  title?: string
  description?: string
  image?: string
  noIndex?: boolean
  /** Optional schema.org JSON-LD object. */
  jsonLd?: Record<string, unknown>
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    document.head.appendChild(el)
  }
  el.href = href
}

/**
 * Sets title, description, canonical and Open Graph tags per route.
 * For full crawler support, pre-render public routes at build time
 * (e.g. vite-plugin-ssr / prerender) — the tags here are already per-page.
 */
export function useSeo({ title, description, image, noIndex, jsonLd }: SeoOptions) {
  const { pathname } = useLocation()
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    const fullTitle = title ? `${title} | ${brand.name}` : site.defaultSeo.title
    const desc = description ?? site.defaultSeo.description
    const img = image ?? site.defaultSeo.image
    const url = `${env.siteUrl}${pathname}`

    document.title = fullTitle
    upsertMeta('name', 'description', desc)
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow')
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', desc)
    upsertMeta('property', 'og:image', img)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:site_name', brand.name)
    upsertMeta('name', 'twitter:title', fullTitle)
    upsertMeta('name', 'twitter:description', desc)
    upsertMeta('name', 'twitter:image', img)
    upsertLink('canonical', url)

    let script: HTMLScriptElement | null = null
    if (jsonLdString) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.textContent = jsonLdString
      document.head.appendChild(script)
    }
    return () => script?.remove()
  }, [title, description, image, noIndex, pathname, jsonLdString])
}
