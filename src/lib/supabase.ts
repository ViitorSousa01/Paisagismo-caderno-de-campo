import { createClient } from '@supabase/supabase-js'
import { Capacitor } from '@capacitor/core'
import { SecureStoragePlugin } from 'capacitor-secure-storage-plugin'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/**
 * Native Android sessions are stored through Android Keystore-backed secure
 * storage. Browser sessions use the browser's standard storage adapter.
 * Never put a service_role key in a browser or Android build.
 */
const nativeAuthStorage = Capacitor.isNativePlatform() ? {
  async getItem(key: string) {
    try { return (await SecureStoragePlugin.get({ key })).value }
    catch { return null }
  },
  async setItem(key: string, value: string) {
    await SecureStoragePlugin.set({ key, value })
  },
  async removeItem(key: string) {
    await SecureStoragePlugin.remove({ key })
  }
} : undefined

export const supabase = url && anonKey
  ? createClient(url, anonKey, {
      auth: {
        storage: nativeAuthStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: !Capacitor.isNativePlatform(),
        flowType: 'pkce'
      }
    })
  : null

export const isCloudConfigured = Boolean(supabase)
// Auth remains gated until provider configuration and release tests are complete.
export const isAuthEnabled = isCloudConfigured && import.meta.env.VITE_ENABLE_AUTH === 'true'
