import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '../api/auth'
import { tokenStore } from '../api/http'
import type { AuthResponse, LoginPayload, Role, SignupPayload, User } from '../types'

interface AuthState {
  user: User | null
  initializing: boolean
  login: (p: LoginPayload) => Promise<User>
  signup: (p: SignupPayload) => Promise<User>
  selectRole: (role: Role) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState(() => !!tokenStore.get())

  useEffect(() => {
    const token = tokenStore.get()
    if (!token) return
    authApi.me(token)
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setInitializing(false))
  }, [])

  const accept = useCallback((res: AuthResponse) => {
    tokenStore.set(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const value = useMemo<AuthState>(() => ({
    user,
    initializing,
    login: async (p) => accept(await authApi.login(p)),
    signup: async (p) => accept(await authApi.signup(p)),
    selectRole: async (role) => accept(await authApi.selectRole(role, tokenStore.get() ?? '')),
    logout: () => { tokenStore.clear(); setUser(null) },
  }), [user, initializing, accept])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
