import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api } from '../api/endpoints'
import { setUnauthorizedHandler, tokenStorage } from '../api/client'
import type { SignupInput, User } from '../api/types'

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  signup: (data: SignupInput) => Promise<User>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()))

  const logout = useCallback(() => {
    tokenStorage.clear()
    setUser(null)
  }, [])

  const loadUser = useCallback(async () => {
    const me = await api.me()
    setUser(me)
    return me
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    if (!tokenStorage.get()) return
    loadUser()
      .catch(() => logout())
      .finally(() => setLoading(false))
  }, [loadUser, logout])

  const login = useCallback(
    async (email: string, password: string) => {
      tokenStorage.set(await api.login(email, password))
      return loadUser()
    },
    [loadUser]
  )

  const signup = useCallback(
    async (data: SignupInput) => {
      tokenStorage.set(await api.signup(data))
      return loadUser()
    },
    [loadUser]
  )

  const refreshUser = useCallback(async () => {
    await loadUser()
  }, [loadUser])

  const value = useMemo(
    () => ({ user, loading, login, signup, logout, refreshUser }),
    [user, loading, login, signup, logout, refreshUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
