import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export const isSupabaseConfigured = Boolean(url && publishableKey)

const client = isSupabaseConfigured
  ? createClient(url, publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

const missingConfiguration = new Proxy(function missingSupabaseConfiguration() {}, {
  get(_target, property) {
    if (property === 'then') return undefined
    return missingConfiguration
  },
  apply() {
    throw new Error('Supabase is not configured. Add the project URL and publishable key to .env.local, then restart Vite.')
  },
})

// The UI can render without credentials; backend actions fail with a clear setup message.
export default client || missingConfiguration
