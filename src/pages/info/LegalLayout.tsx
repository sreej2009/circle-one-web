import type { ReactNode } from 'react'
import { FileWarning } from 'lucide-react'
import { brand } from '@/config/brand'
import { routes } from '@/config/site'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/format'
import { Breadcrumb } from '@/components/ui/Typography'

export interface LegalSection {
  id: string
  title: string
  body: ReactNode
}

const legalLinks = [
  { to: routes.privacy, label: 'Privacy Policy' },
  { to: routes.terms, label: 'Terms & Conditions' },
  { to: routes.cancellation, label: 'Cancellation & Refunds' },
]

/** Shared layout for policy pages: sticky table of contents + readable prose. */
export function LegalLayout({ title, intro, updated, sections, current }: { title: string; intro: ReactNode; updated: string; sections: LegalSection[]; current: string }) {
  return (
    <>
      <header className="border-b border-line bg-sand/60 pt-[calc(var(--nav-h)+1.5rem)] pb-10 sm:pb-14">
        <div className="container-page">
          <Breadcrumb items={[{ label: 'Home', to: routes.home }, { label: title }]} />
          <h1 className="mt-6 text-4xl font-semibold sm:text-5xl">{title}</h1>
          <p className="mt-3 text-sm text-muted">Last updated: {updated}</p>
          <div className="mt-6 flex max-w-3xl items-start gap-3 rounded-xl border border-warning/25 bg-warning-soft p-4 text-sm text-warning">
            <FileWarning className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>
              <strong>Sample content.</strong> This page is a structured draft for {brand.parentBrand} and must be reviewed by qualified legal counsel before launch. It is not legal advice.
            </p>
          </div>
        </div>
      </header>
      <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-10 py-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16 lg:py-16">
        <aside className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:self-start">
          <nav aria-label="On this page">
            <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-muted uppercase">On this page</p>
            <ol className="space-y-1.5 border-l border-line text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="-ml-px block border-l-2 border-transparent py-0.5 pl-4 text-muted hover:border-ink hover:text-ink">
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="mt-8 hidden border-t border-line pt-6 lg:block">
            <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-muted uppercase">Policies</p>
            <ul className="space-y-1.5 text-sm">
              {legalLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={cn('hover:text-ink', l.to === current ? 'font-semibold text-ink' : 'text-muted')} aria-current={l.to === current ? 'page' : undefined}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
        <article className="prose-legal max-w-3xl">
          <div className="text-lg leading-relaxed text-ink/85">{intro}</div>
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`}>
                {i + 1}. {s.title}
              </h2>
              {s.body}
            </section>
          ))}
          <p className="mt-14 border-t border-line pt-6 text-sm">
            Questions about this policy? Write to <a href={`mailto:${brand.supportEmail}`} className="font-medium text-ink underline underline-offset-4">{brand.supportEmail}</a>.
          </p>
        </article>
      </div>
    </>
  )
}
