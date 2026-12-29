import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react'

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', cb)
      return () => mql.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Calls `handler` on pointer-down outside `ref` or on Escape, while `active`. */
export function useDismiss(ref: RefObject<HTMLElement | null>, active: boolean, handler: () => void) {
  useEffect(() => {
    if (!active) return
    const onPointer = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) handler()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && handler()
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [ref, active, handler])
}

/** Seconds remaining until `deadline` (ms epoch); 0 when passed. */
export function useCountdown(deadline: number): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= deadline) clearInterval(t)
    }, 250)
    return () => clearInterval(t)
  }, [deadline])
  return Math.max(0, Math.ceil((deadline - now) / 1000))
}

/** Id of the page section currently crossing the upper-middle of the viewport. */
export function useActiveSection(ids: readonly string[], ready = true): string | undefined {
  const [active, setActive] = useState<string>()
  const key = ids.join(',')
  useEffect(() => {
    if (!ready) return
    const order = key.split(',')
    const visible = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)))
        const current = order.find((id) => visible.has(id))
        if (current) setActive(current)
      },
      { rootMargin: '-30% 0px -65% 0px' },
    )
    order.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [key, ready])
  return active
}

export function useScrolled(threshold = 8): boolean {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [threshold])
  return scrolled
}
