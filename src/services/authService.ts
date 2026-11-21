/**
 * Phone + OTP authentication.
 *
 * ── OTP INTEGRATION POINT ──────────────────────────────────────────────
 * Production flow (backend owns the SMS/WhatsApp provider, e.g. MSG91,
 * Twilio Verify, Gupshup — keys never reach the browser):
 *   POST /auth/otp/request { phone }            → { requestId, expiresInSeconds, resendAfterSeconds }
 *   POST /auth/otp/verify  { requestId, code }  → { user }  + sets httpOnly session cookie
 *   GET  /auth/me                                → { user } | 401
 *   POST /auth/logout
 *   PATCH /me { ...profile }                     → { user }
 * Backend must rate-limit requests and lock out after repeated failures.
 * ───────────────────────────────────────────────────────────────────────
 */
import { bookingConfig } from '@/config/booking'
import { env } from '@/config/env'
import { normalizeMobile } from '@/lib/validation'
import type { User } from '@/types'
import { api, ApiError } from './http'
import { latency, mockStore, randomId } from './mock/store'
import { seedSampleDataFor } from './mock/seed'

export interface OtpRequest {
  requestId: string
  phone: string
  expiresInSeconds: number
  resendAfterSeconds: number
}

export interface AuthService {
  requestOtp(phone: string): Promise<OtpRequest>
  verifyOtp(requestId: string, code: string): Promise<User>
  getCurrentUser(): Promise<User | null>
  updateProfile(patch: Partial<Omit<User, 'id' | 'phone' | 'createdAt'>>): Promise<User>
  logout(): Promise<void>
}

/** Demo OTP accepted by the mock service. Shown in the UI only in mock mode. */
export const MOCK_OTP = '123456'

interface MockOtpSession {
  requestId: string
  phone: string
  expiresAt: number
  attempts: number
}

const mockAuthService: AuthService = {
  async requestOtp(phone) {
    await latency(600)
    const normalized = normalizeMobile(phone)
    const session: MockOtpSession = { requestId: randomId('otp'), phone: normalized, expiresAt: Date.now() + 5 * 60_000, attempts: 0 }
    mockStore.set('otp', session)
    return {
      requestId: session.requestId,
      phone: normalized,
      expiresInSeconds: 300,
      resendAfterSeconds: bookingConfig.otp.resendAfterSeconds,
    }
  },

  async verifyOtp(requestId, code) {
    await latency(700)
    const session = mockStore.get<MockOtpSession | null>('otp', null)
    if (!session || session.requestId !== requestId) throw new ApiError('This code has expired. Request a new one.', 410, 'otp_expired')
    if (Date.now() > session.expiresAt) throw new ApiError('This code has expired. Request a new one.', 410, 'otp_expired')
    if (session.attempts >= 5) throw new ApiError('Too many attempts. Request a new code.', 429, 'otp_locked')
    if (code !== MOCK_OTP) {
      mockStore.set('otp', { ...session, attempts: session.attempts + 1 })
      throw new ApiError('That code doesn’t match. Check the SMS and try again.', 400, 'otp_invalid')
    }
    mockStore.remove('otp')

    const users = mockStore.get<Record<string, User>>('users', {})
    let user = Object.values(users).find((u) => u.phone === session.phone)
    if (!user) {
      user = { id: randomId('usr'), phone: session.phone, name: '', email: '', dob: '', gender: '', nationality: 'Indian', createdAt: new Date().toISOString() }
      users[user.id] = user
      mockStore.set('users', users)
      seedSampleDataFor(user)
    }
    mockStore.set('session', user.id)
    return user
  },

  async getCurrentUser() {
    const id = mockStore.get<string | null>('session', null)
    if (!id) return null
    return mockStore.get<Record<string, User>>('users', {})[id] ?? null
  },

  async updateProfile(patch) {
    await latency(400)
    const id = mockStore.get<string | null>('session', null)
    const users = mockStore.get<Record<string, User>>('users', {})
    if (!id || !users[id]) throw new ApiError('Please sign in again.', 401, 'unauthenticated')
    users[id] = { ...users[id], ...patch }
    mockStore.set('users', users)
    return users[id]
  },

  async logout() {
    await latency(150)
    mockStore.remove('session')
  },
}

const httpAuthService: AuthService = {
  requestOtp: (phone) => api<OtpRequest>('/auth/otp/request', { method: 'POST', body: { phone: `+91${normalizeMobile(phone)}` } }),
  verifyOtp: (requestId, code) => api<{ user: User }>('/auth/otp/verify', { method: 'POST', body: { requestId, code } }).then((r) => r.user),
  getCurrentUser: () =>
    api<{ user: User }>('/auth/me')
      .then((r) => r.user)
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) return null
        throw e
      }),
  updateProfile: (patch) => api<{ user: User }>('/me', { method: 'PATCH', body: patch }).then((r) => r.user),
  logout: () => api<void>('/auth/logout', { method: 'POST' }),
}

export const authService: AuthService = env.useMocks ? mockAuthService : httpAuthService
export const isMockAuth = env.useMocks
