import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { brand } from '@/config/brand'
import { site } from '@/config/site'
import { staticDestinations } from '@/services/propertyService'
import { Logo } from './Logo'

function FooterCol({ title, links }: { title: string; links: readonly { label: string; to: string }[] }) {
  return (
    <div>
      <h2 className="mb-4 font-sans text-xs font-semibold tracking-[0.16em] text-white/50 uppercase">{title}</h2>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-[0.95rem] text-white/80 transition-colors hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Footer() {
  const comingSoon = staticDestinations.filter((d) => d.status === 'coming-soon')
  return (
    <footer className="on-dark print-hidden bg-ink text-white">
      <div className="container-page pt-16 pb-10 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Logo tone="light" size="lg" />
            <p className="mt-5 max-w-sm leading-relaxed text-white/70">{brand.description}</p>
            <ul className="mt-6 space-y-2 text-sm text-white/75">
              <li className="flex items-center gap-2">
                <MapPin className="size-4 text-accent" aria-hidden /> {brand.addressLine}
              </li>
              <li>
                <a href={`mailto:${brand.supportEmail}`} className="flex items-center gap-2 hover:text-white">
                  <Mail className="size-4 text-accent" aria-hidden /> {brand.supportEmail}
                </a>
              </li>
              <li>
                <a href={`tel:${brand.supportPhone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-white">
                  <Phone className="size-4 text-accent" aria-hidden /> {brand.supportPhone}
                </a>
              </li>
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            <FooterCol title="Stay" links={site.footerNav.explore} />
            <FooterCol title={brand.shortName} links={site.footerNav.company} />
            <FooterCol title="Policies" links={site.footerNav.policies} />
            <div>
              <h2 className="mb-4 font-sans text-xs font-semibold tracking-[0.16em] text-white/50 uppercase">Follow</h2>
              <ul className="space-y-2.5">
                {brand.social.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[0.95rem] text-white/80 hover:text-white">
                      {s.label}
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/10 pt-6 text-sm text-white/60">
          <span className="font-medium text-white/80">Next stops:</span>
          {comingSoon.map((d) => (
            <span key={d.slug} className="rounded-full border border-white/15 px-3 py-1">
              {d.city} <span className="text-white/40">· soon</span>
            </span>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {brand.parentBrand}. All rights reserved.
          </p>
          <p>{brand.domain}</p>
        </div>
      </div>
      <div aria-hidden className="overflow-hidden">
        <p className="container-page -mb-[0.22em] font-display text-[22vw] leading-none font-bold tracking-[-0.06em] text-white/[0.04] lowercase select-none lg:text-[17rem]">
          {brand.logo.wordmark}
        </p>
      </div>
    </footer>
  )
}
