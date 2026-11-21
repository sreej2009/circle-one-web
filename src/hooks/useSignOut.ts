import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { routes } from '@/config/site'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'

/**
 * Signs out via the existing auth context and lands on the homepage.
 * Navigates *first* so protected pages (which redirect anonymous users to
 * /login) are unmounted before the session clears.
 */
export function useSignOut() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  return useCallback(async () => {
    await navigate(routes.home, { replace: true })
    await logout()
    toast({ tone: 'info', title: 'You’ve been logged out' })
  }, [logout, navigate, toast])
}
