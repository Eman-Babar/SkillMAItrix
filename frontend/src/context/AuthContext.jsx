import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getStoredMailbox, getStoredTokens, saveStoredMailbox } from '../services/authStorage'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [organization, setOrganization] = useState(null)
  const [currentSessionId, setCurrentSessionId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [devMailbox, setDevMailbox] = useState(() => getStoredMailbox())

  const syncMailbox = useCallback(() => {
    setDevMailbox(getStoredMailbox())
  }, [])

  const clearMailbox = useCallback(() => {
    saveStoredMailbox([])
    setDevMailbox([])
  }, [])

  const hydrateSession = useCallback(async () => {
    const tokens = getStoredTokens()
    if (!tokens?.accessToken) {
      setUser(null)
      setOrganization(null)
      setCurrentSessionId(null)
      setIsLoading(false)
      return
    }
    try {
      const data = await authService.getMe()
      setUser(data.user)
      setOrganization(data.organization)
      setCurrentSessionId(data.currentSessionId)
    } catch {
      setUser(null)
      setOrganization(null)
      setCurrentSessionId(null)
    } finally {
      setIsLoading(false)
      syncMailbox()
    }
  }, [syncMailbox])

  useEffect(() => {
    hydrateSession()
  }, [hydrateSession])

  const registerOrganization = useCallback(
    async (payload) => {
      const data = await authService.registerOrganization(payload)
      setUser(data.user)
      setOrganization(data.organization)
      setCurrentSessionId(data.sessionId)
      syncMailbox()
      return data
    },
    [syncMailbox],
  )

  const login = useCallback(
    async (payload) => {
      const data = await authService.login(payload)
      setUser(data.user)
      setOrganization(data.organization)
      setCurrentSessionId(data.sessionId)
      syncMailbox()
      return data
    },
    [syncMailbox],
  )

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
    setOrganization(null)
    setCurrentSessionId(null)
  }, [])

  const verifyEmail = useCallback(
    async (token) => {
      const res = await authService.verifyEmail(token)
      if (user && res.user?.id === user.id) {
        setUser(res.user)
      }
      syncMailbox()
      return res
    },
    [user, syncMailbox],
  )

  const resendVerification = useCallback(async () => {
    const res = await authService.resendVerification()
    syncMailbox()
    return res
  }, [syncMailbox])

  const requestPasswordReset = useCallback(
    async (email) => {
      const res = await authService.requestPasswordReset(email)
      syncMailbox()
      return res
    },
    [syncMailbox],
  )

  const updateProfile = useCallback(async (payload) => {
    const res = await authService.updateProfile(payload)
    setUser(res.user)
    setOrganization(res.organization)
    return res
  }, [])

  const updateOrganization = useCallback(async (payload) => {
    const res = await authService.updateOrganization(payload)
    setOrganization(res.organization)
    return res
  }, [])

  const value = useMemo(
    () => ({
      user,
      organization,
      currentSessionId,
      isAuthenticated: Boolean(user),
      isLoading,
      devMailbox,
      clearMailbox,
      syncMailbox,
      hydrateSession,
      registerOrganization,
      login,
      logout,
      verifyEmail,
      resendVerification,
      requestPasswordReset,
      updateProfile,
      updateOrganization,
    }),
    [
      user,
      organization,
      currentSessionId,
      isLoading,
      devMailbox,
      clearMailbox,
      syncMailbox,
      hydrateSession,
      registerOrganization,
      login,
      logout,
      verifyEmail,
      resendVerification,
      requestPasswordReset,
      updateProfile,
      updateOrganization,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
