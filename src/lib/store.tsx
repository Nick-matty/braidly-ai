import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from './api.ts'
import type { MeResponse, Preferences } from './types.ts'

type Toast = { id: number; message: string; tone: 'ok' | 'error' } | null

type AppState = {
  me: MeResponse | null
  loading: boolean
  signedIn: boolean
  savedIds: Set<string>
  toast: Toast
  refresh: () => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  toggleSaved: (hairstyleId: string) => Promise<boolean>
  savePrefs: (prefs: Preferences) => Promise<void>
  notify: (message: string, tone?: 'ok' | 'error') => void
}

const AppContext = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<MeResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState<Toast>(null)

  const notify = useCallback((message: string, tone: 'ok' | 'error' = 'ok') => {
    setToast({ id: Date.now(), message, tone })
  }, [])

  const loadSaved = useCallback(async () => {
    try {
      const data = await api.saved()
      setSavedIds(new Set(data.saved.map((s) => s.hairstyle_id)))
    } catch {
      setSavedIds(new Set())
    }
  }, [])

  const refresh = useCallback(async () => {
    try {
      const data = await api.me()
      setMe(data)
      if (data.user) await loadSaved()
      else setSavedIds(new Set())
    } catch {
      setMe({ user: null })
    } finally {
      setLoading(false)
    }
  }, [loadSaved])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const signIn = useCallback(
    async (email: string, password: string) => {
      await api.login(email, password)
      await refresh()
      notify('Welcome back.')
    },
    [refresh, notify],
  )

  const signUp = useCallback(
    async (email: string, password: string) => {
      await api.signup(email, password)
      await refresh()
      notify('Your account is ready.')
    },
    [refresh, notify],
  )

  const signOut = useCallback(async () => {
    await api.logout()
    setMe({ user: null })
    setSavedIds(new Set())
  }, [])

  const toggleSaved = useCallback(
    async (hairstyleId: string) => {
      if (!me?.user) {
        const error = new Error('Sign in to save hairstyles.') as Error & { code?: string }
        error.code = 'unauthorized'
        throw error
      }
      const already = savedIds.has(hairstyleId)
      setSavedIds((prev) => {
        const next = new Set(prev)
        if (already) next.delete(hairstyleId)
        else next.add(hairstyleId)
        return next
      })
      try {
        if (already) await api.unsave(hairstyleId)
        else await api.save(hairstyleId)
        notify(already ? 'Removed from your hairstyles.' : 'Saved to your hairstyles.')
        return !already
      } catch (err) {
        setSavedIds((prev) => {
          const next = new Set(prev)
          if (already) next.add(hairstyleId)
          else next.delete(hairstyleId)
          return next
        })
        throw err
      }
    },
    [me, savedIds, notify],
  )

  const savePrefs = useCallback(async (prefs: Preferences) => {
    const data = await api.savePreferences(prefs)
    setMe((prev) => (prev ? { ...prev, preferences: data.preferences } : prev))
  }, [])

  const value = useMemo<AppState>(
    () => ({
      me,
      loading,
      signedIn: Boolean(me?.user),
      savedIds,
      toast,
      refresh,
      signIn,
      signUp,
      signOut,
      toggleSaved,
      savePrefs,
      notify,
    }),
    [me, loading, savedIds, toast, refresh, signIn, signUp, signOut, toggleSaved, savePrefs, notify],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppState {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
