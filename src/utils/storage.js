const ONLINE_SESSION_KEY = 'cricgrid-online-room-v1'
const RESULT_KEY = 'cricgrid-result-v1'

export function readOnlineSession() {
  try {
    const value = localStorage.getItem(ONLINE_SESSION_KEY)
    return value ? JSON.parse(value) : null
  } catch {
    return null
  }
}

export function writeOnlineSession(session) {
  localStorage.setItem(ONLINE_SESSION_KEY, JSON.stringify(session))
}

export function clearOnlineSession() {
  localStorage.removeItem(ONLINE_SESSION_KEY)
}

export function writeLastResult(result) {
  sessionStorage.setItem(RESULT_KEY, JSON.stringify(result))
}

export function readLastResult() {
  try {
    const value = sessionStorage.getItem(RESULT_KEY)
    return value ? JSON.parse(value) : null
  } catch {
    return null
  }
}

export function clearLastResult() {
  sessionStorage.removeItem(RESULT_KEY)
}
