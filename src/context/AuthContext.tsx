import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authService, type OtpRequest } from '@/services/authService'
import type { User } from '@/types'

type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

interface AuthContextValue {
  user: User | null
  status: AuthStatus
  requestOtp: (phone: string) => Promise<OtpRequest>
  verifyOtp: (requestId: string, code: string) => Promise<User>
  updateProfile: (patch: Partial<Omit<User, 'id' | 'phone' | 'createdAt'>>) => Promise<User>
  refresh: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  const refresh = useCallback(async () => {
    try {
      const u = await authService.getCurrentUser()
      setUser(u)
      setStatus(u ? 'authenticated' : 'anonymous')
    } catch {
      setUser(null)
      setStatus('anonymous')
    }
  }, [])

  // Restore the session once on load.
  useEffect(() => {
    let active = true
    authService.getCurrentUser().then(
      (u) => {
        if (!active) return
        setUser(u)
        setStatus(u ? 'authenticated' : 'anonymous')
      },
      () => active && setStatus('anonymous'),
    )
    return () => {
      active = false
    }
  }, [])

  const verifyOtp = useCallback(async (requestId: string, code: string) => {
    const u = await authService.verifyOtp(requestId, code)
    setUser(u)
    setStatus('authenticated')
    return u
  }, [])

  const updateProfile = useCallback(async (patch: Partial<Omit<User, 'id' | 'phone' | 'createdAt'>>) => {
    const u = await authService.updateProfile(patch)
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
    setStatus('anonymous')
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, requestOtp: authService.requestOtp, verifyOtp, updateProfile, refresh, logout }),
    [user, status, verifyOtp, updateProfile, refresh, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
