import supabase from '../config/supabase.js'

let sessionPromise = null

async function getSession() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const { data, error } = await supabase.auth.getSession()

      if (error) throw error

      if (data.session) return data.session

      const login = await supabase.auth.signInAnonymously()

      if (login.error) throw login.error

      if (!login.data.session) {
        throw new Error('Could not create a guest session.')
      }

      return login.data.session
    })().finally(() => {
      sessionPromise = null
    })
  }

  return sessionPromise
}

export async function campaignRequest(action, payload = {}) {
  const session = await getSession()

  const response = await fetch('/api/ai/campaign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`
    },
    body: JSON.stringify({ ...payload, action })
  })

  const result = await response.json().catch(() => null)

  if (!response.ok || !result?.success) {
    const error = new Error(
      result?.error || 'Campaign server is unavailable.'
    )

    error.statusCode = response.status

    throw error
  }

  return result.data
}