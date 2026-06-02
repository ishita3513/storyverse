'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { api, User } from '@/lib/api'

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('sv_access')
    if (!token) {
      setLoading(false)
      return
    }
    api.auth
      .me()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('sv_access')
        localStorage.removeItem('sv_refresh')
      })
      .finally(() => setLoading(false))
  }, [])

  async function login(email: string, password: string) {
    const res = await api.auth.login(email, password)
    localStorage.setItem('sv_access', res.accessToken)
    localStorage.setItem('sv_refresh', res.refreshToken)
    setUser(res.user)
  }

  async function signup(email: string, username: string, password: string) {
    const res = await api.auth.signup(email, username, password)
    localStorage.setItem('sv_access', res.accessToken)
    localStorage.setItem('sv_refresh', res.refreshToken)
    setUser(res.user)
  }

  function logout() {
    const refresh = localStorage.getItem('sv_refresh')
    if (refresh) api.auth.logout(refresh).catch(() => {})
    localStorage.removeItem('sv_access')
    localStorage.removeItem('sv_refresh')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
