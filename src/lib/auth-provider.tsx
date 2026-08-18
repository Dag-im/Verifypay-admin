import { useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import {
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  refreshSession,
  type LoginResponse,
} from './api'
import { AuthContext, type AuthState } from './auth-context'

export function AuthProvider({ children }: PropsWithChildren) {
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [user, setUser] = useState<LoginResponse['user'] | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false;
    async function restore() {
      try {
        await refreshSession()
        const currentUser = await getCurrentUser()
        if (!cancelled && currentUser.role === 'PLATFORM_ADMIN') {
          setAccessToken('cookie-session')
          setUser(currentUser)
        }
      } catch {
        if (!cancelled) {
          setAccessToken(null)
          setUser(null)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    void restore()
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      user,
      accessToken,
      isLoading,
      async signIn(phone: string, password: string) {
        const result = await loginRequest(phone, password)
        if (result.user.role !== 'PLATFORM_ADMIN') {
          throw new Error('Only platform admins can access this console.')
        }
        setAccessToken('cookie-session')
        setUser(result.user)
      },
      async signOut() {
        await logoutRequest()
        setAccessToken(null)
        setUser(null)
      },
    }),
    [accessToken, isLoading, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
