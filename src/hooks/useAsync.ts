import { useCallback, useEffect, useState } from 'react'

export interface AsyncState<T> {
  data: T | undefined
  error: Error | null
  loading: boolean
  reload: () => void
}

interface Settled<T> {
  key: string | null
  data: T | undefined
  error: Error | null
}

/**
 * Minimal data-fetching hook for service calls.
 * `loading` is derived (the last settled result belongs to different deps),
 * so no state is set synchronously inside the effect, and stale responses
 * from superseded requests are ignored. `deps` must be serialisable primitives.
 * Swap for TanStack Query if caching/refetching becomes important.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [tick, setTick] = useState(0)
  const key = JSON.stringify([...deps, tick])
  const [settled, setSettled] = useState<Settled<T>>({ key: null, data: undefined, error: null })

  useEffect(() => {
    let active = true
    fn().then(
      (data) => active && setSettled({ key, data, error: null }),
      (e: unknown) => active && setSettled((s) => ({ key, data: s.data, error: e instanceof Error ? e : new Error(String(e)) })),
    )
    return () => {
      active = false
    }
    // `fn` is intentionally captured from the render where `key` changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  const loading = settled.key !== key
  return { data: settled.data, error: loading ? null : settled.error, loading, reload }
}
