import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/**
 * Null until the owner configures the Supabase project.
 * Never put a service_role key in a browser or Android build.
 */
export const supabase = url && anonKey
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null

export const isCloudConfigured = Boolean(supabase)
// Auth stays disabled until cloud data sync and migration are implemented and tested.
export const isAuthEnabled = isCloudConfigured && import.meta.env.VITE_ENABLE_AUTH === 'true'
