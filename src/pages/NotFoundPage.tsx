import { ArrowLeft } from 'lucide-react'
import { routes } from '@/config/site'
import { useSeo } from '@/hooks/useSeo'
import { ButtonLink } from '@/components/ui/Button'

export default function NotFoundPage({ title = 'This page wandered off', message = 'The link may be broken, or the page may have moved. Let’s get you back to somewhere familiar.' }: { title?: string; message?: string }) {
  useSeo({ title: 'Page not found', noIndex: true })
  return (
    <section className="container-page grid min-h-[80vh] place-items-center pt-[var(--nav-h)] text-center">
      <div className="max-w-md">
        <p className="font-display text-[7rem] leading-none font-bold tracking-tighter text-sand-deep">404</p>
        <h1 className="mt-2 text-3xl font-semibold">{title}</h1>
        <p className="mt-3 text-muted">{message}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink to={routes.home} variant="dark" iconLeft={<ArrowLeft className="size-4" aria-hidden />}>
            Back to home
          </ButtonLink>
          <ButtonLink to={routes.locations} variant="outline">
            See our locations
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
