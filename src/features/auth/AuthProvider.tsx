import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { Capacitor } from '@capacitor/core'
import { isSupabaseConfigured, requireSupabase, supabase } from '../../lib/supabase/client'
import { resolveAuthRedirectUrl } from './authRedirect'

export type WorkspaceType = 'individual' | 'company' | 'condominium' | 'club'

export interface SignUpInput {
  email: string
  password: string
  fullName: string
  workspaceName?: string
  workspaceType?: WorkspaceType
  privacyAcceptedAt: string
}

type AuthStatus = 'loading' | 'unconfigured' | 'anonymous' | 'authenticated'

interface AuthContextValue {
  status: AuthStatus
  session: Session | null
  user: User | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (input: SignUpInput) => Promise<{ needsEmailConfirmation: boolean }>
  signOut: () => Promise<void>
  sendPasswordReset: (email: string, redirectTo?: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
  passwordRecovery: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

function getAuthRedirectUrl(): string {
  return resolveAuthRedirectUrl({
    origin: window.location.origin,
    baseUrl: import.meta.env.BASE_URL,
    configuredUrl: import.meta.env.VITE_AUTH_REDIRECT_URL,
    isNative: Capacitor.isNativePlatform(),
  })
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [passwordRecovery, setPasswordRecovery] = useState(false)
  const [status, setStatus] = useState<AuthStatus>(
    isSupabaseConfigured ? 'loading' : 'unconfigured',
  )

  useEffect(() => {
    if (!supabase) {
      setStatus('unconfigured')
      return
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true)
      if (event === 'SIGNED_OUT') setPasswordRecovery(false)
      setSession(nextSession)
      setStatus(nextSession?.user ? 'authenticated' : 'anonymous')
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await requireSupabase().auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) throw error
  }, [])

  const signUp = useCallback(async (input: SignUpInput) => {
    const { data, error } = await requireSupabase().auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        emailRedirectTo: getAuthRedirectUrl(),
        data: {
          full_name: input.fullName.trim(),
          workspace_name: input.workspaceName?.trim() || undefined,
          workspace_type: input.workspaceType ?? 'individual',
          privacy_policy_accepted_at: input.privacyAcceptedAt,
          privacy_policy_version: '1.1',
        },
      },
    })
    if (error) throw error

    return { needsEmailConfirmation: !data.session }
  }, [])

  const signOut = useCallback(async () => {
    const { error } = await requireSupabase().auth.signOut()
    if (error) throw error
  }, [])

  const sendPasswordReset = useCallback(async (email: string, redirectTo?: string) => {
    const { error } = await requireSupabase().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: redirectTo ?? getAuthRedirectUrl(),
    })
    if (error) throw error
  }, [])

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await requireSupabase().auth.updateUser({ password })
    if (error) throw error
    setPasswordRecovery(false)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    status,
    session,
    user: session?.user ?? null,
    signIn,
    signUp,
    signOut,
    sendPasswordReset,
    updatePassword,
    passwordRecovery,
  }), [status, session, signIn, signUp, signOut, sendPasswordReset, updatePassword, passwordRecovery])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider.')
  return context
}
