import { useCallback, useEffect, useRef, useState } from 'react'
import { isSupabaseConfigured } from '../config/supabase.js'
import { getRoom, getRoomPlayers, subscribeToRoom, unsubscribeFromRoom } from '../services/matchService.js'
import { getServerTimeOffset } from '../services/timerService.js'

export default function useOnlineRoom(roomId, enabled = true) {
  const [room, setRoom] = useState(null)
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(Boolean(roomId && enabled))
  const [error, setError] = useState('')
  const [connection, setConnection] = useState('connecting')
  const [serverOffset, setServerOffset] = useState(0)
  const refreshRef = useRef(async () => null)

  const refresh = useCallback((force = false) => refreshRef.current(force), [])

  useEffect(() => {
    if (!enabled || !roomId) {
      setLoading(false)
      return undefined
    }
    setLoading(true)
    setRoom(null)
    setPlayers([])
    setConnection('connecting')
    setError('')
    if (!isSupabaseConfigured) {
      setError('Add your Supabase project URL and publishable key to .env.local to load this room.')
      setLoading(false)
      setConnection('offline')
      return undefined
    }

    let active = true
    let inFlightPromise = null
    let channel = null

    const refreshRoom = (force = false) => {
      if (!active) return Promise.resolve(null)
      if (inFlightPromise) return force ? inFlightPromise.then(() => refreshRoom()) : inFlightPromise
      inFlightPromise = Promise.all([getRoom(roomId), getRoomPlayers(roomId)])
        .then(([nextRoom, nextPlayers]) => {
          if (!active) return null
          setRoom(nextRoom)
          setPlayers(nextPlayers)
          setError('')
          setLoading(false)
          return { room: nextRoom, players: nextPlayers }
        })
        .catch((err) => {
          if (active) {
            setError(err.message || 'Could not load this room.')
            setLoading(false)
          }
          return null
        })
        .finally(() => { inFlightPromise = null })
      return inFlightPromise
    }

    refreshRef.current = refreshRoom
    void refreshRoom()
    getServerTimeOffset().then((offset) => active && setServerOffset(offset)).catch(() => {})

    try {
      channel = subscribeToRoom(
        roomId,
        () => void refreshRoom(),
        () => void refreshRoom(),
        () => void refreshRoom(),
        (status) => {
          if (!active) return
          setConnection(status)
          if (status === 'SUBSCRIBED') {
            void refreshRoom()
            getServerTimeOffset().then((offset) => active && setServerOffset(offset)).catch(() => {})
          }
        },
      )
    } catch (err) {
      setConnection('offline')
      setError(err.message || 'Live updates are unavailable; retrying with room refreshes.')
    }

    const poll = window.setInterval(() => void refreshRoom(), 4000)
    const refreshOnFocus = () => { if (document.visibilityState === 'visible' || navigator.onLine) void refreshRoom() }
    window.addEventListener('focus', refreshOnFocus)
    window.addEventListener('online', refreshOnFocus)

    return () => {
      active = false
      window.clearInterval(poll)
      window.removeEventListener('focus', refreshOnFocus)
      window.removeEventListener('online', refreshOnFocus)
      refreshRef.current = async () => null
      void unsubscribeFromRoom(channel)
    }
  }, [roomId, enabled])

  return { room, players, loading, error, connection, serverOffset, refresh }
}
