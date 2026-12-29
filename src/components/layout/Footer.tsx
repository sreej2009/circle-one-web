import { Link } from 'react-router-dom'
import { Mail, Phone } from 'lucide-react'
import { brand } from '@/config/brand'
import { site } from '@/config/site'
import { SocialIcon } from '@/components/ui/SocialIcon'
import { Logo } from './Logo'

/** Simplified footer: brand, primary links, policies, social, copyright. */
export function Footer() {
  return (
    <footer className="on-dark print-hidden bg-ink text-white">
      <div className="container-page py-14 sm:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Logo tone="light" size="lg" />
            <p className="mt-4 font-display text-xl font-semibold text-white">{brand.tagline}</p>
            <ul className="mt-5 space-y-2 text-sm text-white/65">
              <li>
                <a href={`mailto:${brand.supportEmail}`} className="inline-flex items-center gap-2 hover:text-white">
                  <Mail className="size-4" aria-hidden /> {brand.supportEmail}
                </a>
              </li>
              <li>
                <a href={`tel:${brand.supportPhone.replace(/\s/g, '')}`} className="inline-flex items-center gap-2 hover:text-white">
                  <Phone className="size-4" aria-hidden /> {brand.supportPhone}
                </a>
              </li>
            </ul>
          </div>

          <nav aria-label="Footer" className="md:pt-2">
            <ul className="grid grid-cols-2 gap-x-12 gap-y-3 sm:flex sm:gap-8">
              {site.mainNav.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="font-display text-lg font-semibold text-white/85 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="flex gap-2 md:pt-1" aria-label="Social">
            {brand.social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${brand.name} on ${s.label}`}
                  className="grid size-11 place-items-center rounded-xl border border-white/15 text-white/80 transition-colors hover:border-white/40 hover:text-white"
                >
                  <SocialIcon name={s.label} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {brand.parentBrand}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {site.footerPolicies.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
