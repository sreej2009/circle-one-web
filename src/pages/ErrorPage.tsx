import { useRouteError } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import { env } from '@/config/env'
import { routes } from '@/config/site'
import { Logo } from '@/components/layout/Logo'
import { Button, ButtonLink } from '@/components/ui/Button'

/**
 * Shown when a route crashes or its code fails to load (e.g. a tab left open
 * across a deploy, where a reload fixes it). Error details appear in dev only.
 */
export default function ErrorPage() {
  const error = useRouteError()
  const detail = error instanceof Error ? error.message : String(error)
  return (
    <main className="on-dark grid min-h-dvh grid-rows-[auto_1fr] bg-ink text-white">
      <div className="container-page flex h-[var(--nav-h)] items-center">
        <Logo tone="light" />
      </div>
      <div className="container-page flex flex-col justify-end pb-16 sm:justify-center sm:pb-[calc(var(--nav-h)+2rem)]" role="alert">
        <h1 className="max-w-3xl text-5xl leading-[0.95] font-semibold text-white sm:text-7xl">
          We took a <span className="serif-accent text-accent">wrong turn.</span>
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-white/75">This page didn’t load properly. Reloading usually fixes it.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={() => window.location.reload()} iconLeft={<RotateCw className="size-4" aria-hidden />}>
            Reload page
          </Button>
          <ButtonLink to={routes.home} reloadDocument size="lg" variant="light" className="bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20">
            Back to home
          </ButtonLink>
        </div>
        {env.isDev && <pre className="mt-10 max-w-3xl overflow-x-auto rounded-xl bg-white/8 p-4 text-sm whitespace-pre-wrap text-white/80">{detail}</pre>}
      </div>
    </main>
  )
}
