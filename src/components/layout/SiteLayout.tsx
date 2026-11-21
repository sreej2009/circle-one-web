import { Suspense } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { m } from 'framer-motion'
import { LoadingState } from '@/components/ui/Feedback'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { MobileBottomNav } from './MobileBottomNav'

/** Public shell: navbar, animated page outlet, footer. */
export function SiteLayout({ footer = true }: { footer?: boolean }) {
  const { pathname } = useLocation()
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="min-h-[70vh] outline-none">
        <Suspense fallback={<LoadingState label="Loading page" className="pt-[var(--nav-h)]" />}>
          <m.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
            <Outlet />
          </m.div>
        </Suspense>
      </main>
      {footer && <Footer />}
      <MobileBottomNav />
      <ScrollRestoration />
    </>
  )
}
