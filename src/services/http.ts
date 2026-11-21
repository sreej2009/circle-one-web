import { env } from '@/config/env'

/**
 * Thin fetch wrapper for the Circle One backend.
 * Auth is expected to be an httpOnly session cookie set by the backend after
 * OTP verification, so no tokens are stored in JS-accessible storage.
 */
export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export async function api<T>(path: string, options: { method?: Method; body?: unknown; query?: Record<string, string | number | undefined>; signal?: AbortSignal } = {}): Promise<T> {
  if (!env.apiBaseUrl) throw new ApiError('API base URL is not configured (VITE_API_BASE_URL).', 0, 'no_api_url')

  const url = new URL(`${env.apiBaseUrl}${path}`)
  Object.entries(options.query ?? {}).forEach(([k, v]) => v !== undefined && v !== '' && url.searchParams.set(k, String(v)))

  const res = await fetch(url, {
    method: options.method ?? 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  })

  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiError(data?.message ?? `Request failed (${res.status})`, res.status, data?.code)
  }
  return data as T
}
