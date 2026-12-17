/**
 * AuthContext.jsx — Contexte d'authentification global
 * Fournit : user, token, login(), logout(), register(), loading
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authService } from '../services/index'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [token,   setToken]   = useState(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)  // true pendant la vérification initiale

  /* ── Recharge le profil si un token existe au démarrage ── */
  useEffect(() => {
    const init = async () => {
      const savedToken = localStorage.getItem('token')
      if (savedToken) {
        try {
          const { data } = await authService.getProfile()
          setUser(data)
        } catch {
          // Token invalide ou expiré
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setToken(null)
        }
      }
      setLoading(false)
    }
    init()
  }, [])

  /* ── Connexion ── */
  const login = useCallback(async (email, password) => {
  const { data } = await authService.login({
    email,
    password
  })

  localStorage.setItem('token', data.token)
  if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken)
  setToken(data.token)
  setUser(data.user)

  return data
}, [])


  /* ── Inscription ── */
  const register = useCallback(async (userData) => {
    const { data } = await authService.register(userData)
    localStorage.setItem('token', data.token)
    if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken)
    setToken(data.token)
    setUser(data.user)
    return data
  }, [])

  /* ── Déconnexion ── */
  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  /* ── Mise à jour du profil (utilisé dans UserProfile) ── */
  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser)
  }, [])

  const isAdmin = user?.role === 'ADMIN' || user?.roles?.includes('ROLE_ADMIN')
  const isAuthenticated = Boolean(user && token)

  return (
    <AuthContext.Provider value={{ user, token, loading, isAdmin, isAuthenticated, login, logout, register, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

/** Hook raccourci */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export default AuthContext
