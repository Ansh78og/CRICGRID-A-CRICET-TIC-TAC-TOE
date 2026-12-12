import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, Globe2, Link2, Radio, Shield, Users, Wifi, WifiOff } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'
import useOnlineRoom from '../hooks/useOnlineRoom.js'
import { GAME_MODES, getGameModes } from '../services/gridService.js'
import { createRoom, ensureAuthentication, joinRoom, startMatch } from '../services/matchService.js'
import { cancelRoom, getMyRooms, leaveRoom, reconnectToRoom } from '../services/roomService.js'
import { getModeLabel } from '../data/gameModes.js'
import { isSupabaseConfigured } from '../config/supabase.js'
import { clearOnlineSession, readOnlineSession, writeOnlineSession } from '../utils/storage.js'

const fallbackModes = GAME_MODES.map((id, sort_order) => ({ id, sort_order }))

export default function OnlinePage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const invitationCode = params.get('room') || ''
  const [tab, setTab] = useState(invitationCode ? 'join' : 'create')
  const [username, setUsername] = useState('')
  const [roomCode, setRoomCode] = useState(invitationCode.toUpperCase())
  const [mode, setMode] = useState('ipl')
  const [timer, setTimer] = useState(30)
  const [modes, setModes] = useState(isSupabaseConfigured ? [] : fallbackModes)
  const [modeLoading, setModeLoading] = useState(isSupabaseConfigured)
  const [roomSession, setRoomSession] = useState(() => invitationCode ? null : readOnlineSession())
  const [recentRooms, setRecentRooms] = useState([])
  const [recoveringRooms, setRecoveringRooms] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const { room, players, loading: roomLoading, error: roomError, connection, refresh } = useOnlineRoom(roomSession?.roomId, Boolean(roomSession?.roomId))

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    getGameModes().then((rows) => {
      if (!active) return
      const available = Array.isArray(rows) ? rows : []
      setModes(available)
      if (available.length && !available.some((item) => item.id === mode)) setMode(available[0].id)
      if (!available.length) setError('The backend returned no enabled game modes.')
    }).catch((err) => active && setError(err.message)).finally(() => active && setModeLoading(false))
    if (!roomSession) {
      setRecoveringRooms(true)
      getMyRooms().then((rows) => active && setRecentRooms(Array.isArray(rows) ? rows : [])).catch(() => {}).finally(() => active && setRecoveringRooms(false))
    }
    return () => { active = false }
  }, [Boolean(roomSession)])

  const saveRoomSession = (data, name) => {
    const next = {
      roomId: data.room_id,
      roomCode: data.room_code,
      color: data.color,
      mode: data.mode,
      username: name,
    }
    writeOnlineSession(next)
    setRoomSession(next)
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    if (!isSupabaseConfigured) return setError('Add the Supabase URL and publishable key to .env.local, then restart Vite.')
    if (!modes.some((item) => item.id === mode)) return setError('Choose a game mode returned by the backend.')
    setError('')
    setBusy(true)
    try {
      const name = username.trim() || 'Player 1'
      const result = await createRoom(name, mode, timer)
      saveRoomSession(result, name)
      setMode(result.mode || mode)
    } catch (err) {
      setError(err.message || 'Could not create a room.')
    } finally { setBusy(false) }
  }

  const handleJoin = async (event) => {
    event.preventDefault()
    if (!isSupabaseConfigured) return setError('Add the Supabase URL and publishable key to .env.local, then restart Vite.')
    setError('')
    setBusy(true)
    try {
      const name = username.trim() || 'Player 2'
      const result = await joinRoom(roomCode.trim().toUpperCase(), name)
      saveRoomSession(result, name)
      setMode(result.mode || mode)
    } catch (err) {
      setError(err.message || 'Could not join that room.')
    } finally { setBusy(false) }
  }

  const copyInvite = async () => {
    const invite = `${window.location.origin}/online?room=${room?.room_code || roomSession?.roomCode || ''}`
    try {
      await navigator.clipboard.writeText(invite)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setError(`Copy this invitation link: ${invite}`)
    }
  }

  const handleStart = async () => {
    if (!room || roomSession?.color !== 'red' || players.length < 2) return
    setBusy(true)
    setError('')
    try {
      await startMatch(room.id)
      await refresh(true)
      navigate('/game', { state: { type: 'online' } })
    } catch (err) {
      setError(err.message || 'Could not start the match.')
    } finally { setBusy(false) }
  }

  const handleResume = () => {
    if (room?.status === 'active') navigate('/game', { state: { type: 'online' } })
    else if (room && ['finished', 'draw'].includes(room.status)) navigate('/results', { state: { type: 'online', roomId: room.id } })
  }

  const handleLeave = async () => {
    if (!room || !window.confirm('Leave this room?')) return
    setBusy(true)
    try {
      if (roomSession?.color === 'red' && room.status === 'waiting') await cancelRoom(room.id)
      else await leaveRoom(room.id)
      clearOnlineSession()
      setRoomSession(null)
      setError('')
      setTab('create')
    } catch (err) {
      setError(err.message || 'Could not leave the room.')
    } finally { setBusy(false) }
  }

  const recoverRoom = async (savedRoom) => {
    setBusy(true)
    setError('')
    try {
      const user = await ensureAuthentication()
      const restored = await reconnectToRoom(savedRoom.room_id)
      const ownPlayer = restored.players.find((player) => player.user_id === user.id)
      const recovered = {
        roomId: savedRoom.room_id,
        roomCode: savedRoom.room_code,
        color: ownPlayer?.color || savedRoom.color,
        mode: savedRoom.mode,
        username: ownPlayer?.username || savedRoom.username,
      }
      writeOnlineSession(recovered)
      setRoomSession(recovered)
    } catch (err) {
      setError(err.message || 'Could not reconnect to that room.')
    } finally { setBusy(false) }
  }

  const connected = connection === 'SUBSCRIBED'
  const displayRoomCode = room?.room_code || roomSession?.roomCode
  const canStart = room?.status === 'waiting' && roomSession?.color === 'red' && players.length === 2

  return (
    <>
      <SiteHeader />
      <main className="inner-page container online-page">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to home</Link>
        <div className="page-intro"><span className="eyebrow"><Globe2 size={14} /> ONLINE MULTIPLAYER</span><h1>Bring a rival.</h1><p>Create a private room or join your friend's match.</p></div>

        {!roomSession ? (
          <div className="online-layout">
            <section className="form-panel online-panel">
              <div className="online-tabs" role="tablist"><button className={tab === 'create' ? 'is-active' : ''} onClick={() => { setTab('create'); setError('') }} role="tab">Create a room</button><button className={tab === 'join' ? 'is-active' : ''} onClick={() => { setTab('join'); setError('') }} role="tab">Join a room</button></div>
              {tab === 'create' ? (
                <form onSubmit={handleCreate} className="room-form">
                  <div className="room-form-head"><span className="panel-icon"><Radio size={19} /></span><h2>Host a match</h2><p>Create a Supabase room and invite one friend.</p></div>
                  <label className="field-label">YOUR PLAYER NAME<input required maxLength={30} value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Enter your name" /></label>
                  <label className="field-label room-field-gap">CRICKET MODE<select value={mode} onChange={(event) => setMode(event.target.value)}>{modes.map((item) => <option key={item.id} value={item.id}>{getModeLabel(item.id, modes)}</option>)}</select></label>
                  <label className="field-label room-field-gap">TURN TIMER<select value={timer} onChange={(event) => setTimer(Number(event.target.value))}><option value="15">15 seconds</option><option value="30">30 seconds</option><option value="60">60 seconds</option><option value="0">No timer</option></select></label>
                  {error && <p className="form-error">{error}</p>}
                  <button className="button button-primary button-full" disabled={busy || modeLoading || (isSupabaseConfigured && !modes.length)}>{busy || modeLoading ? 'Loading match options…' : 'Create private room'} <ArrowRight size={17} /></button>
                </form>
              ) : (
                <form onSubmit={handleJoin} className="room-form">
                  <div className="room-form-head"><span className="panel-icon"><Link2 size={19} /></span><h2>Join a match</h2><p>Enter the six-character code your friend shared.</p></div>
                  <label className="field-label">YOUR PLAYER NAME<input required maxLength={30} value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Enter your name" /></label>
                  <label className="field-label room-field-gap">ROOM CODE<input required className="room-code-input" maxLength={6} autoCapitalize="characters" value={roomCode} onChange={(event) => setRoomCode(event.target.value.toUpperCase())} placeholder="E.G. 7KQ2M1" /></label>
                  {error && <p className="form-error">{error}</p>}
                  <button className="button button-primary button-full" disabled={busy}>{busy ? 'Joining room…' : 'Join room'} <ArrowRight size={17} /></button>
                </form>
              )}
              {!isSupabaseConfigured && <p className="online-mock-note"><Shield size={14} /> Add the backend's browser-safe Supabase URL and publishable key to connect.</p>}
              {isSupabaseConfigured && !roomSession && (recoveringRooms || recentRooms.length > 0) && <div className="recover-rooms"><span className="eyebrow">YOUR RECENT ROOMS</span>{recoveringRooms ? <small>Checking your saved rooms…</small> : recentRooms.map((savedRoom) => <button className="recover-room" key={savedRoom.room_id} disabled={busy} onClick={() => recoverRoom(savedRoom)}><span><b>{savedRoom.room_code}</b><small>{savedRoom.username} · {getModeLabel(savedRoom.mode, modes)}</small></span><i className={`room-status status-${savedRoom.status}`}>{savedRoom.status}</i><ArrowRight size={14} /></button>)}</div>}
            </section>
            <aside className="online-aside"><div className="online-aside-glow" /><span className="eyebrow">PRIVATE BY DESIGN</span><h2>Your match.<br /><span>Your rules.</span></h2><p>Room codes make it easy to invite just one friend. The backend handles player identity, turn validation, and shared board state.</p><div className="online-feature"><span><Users size={17} /></span><div><b>Two authenticated guests</b><small>Anonymous sign-in keeps the flow simple</small></div></div><div className="online-feature"><span><Wifi size={17} /></span><div><b>Live room updates</b><small>Realtime with polling recovery</small></div></div></aside>
          </div>
        ) : (
          <section className="lobby-panel">
            <div className="lobby-head"><div><span className="eyebrow"><span className={`live-pulse ${connected ? '' : 'pulse-waiting'}`} /> ROOM LOBBY</span><h2>{room?.status === 'active' ? 'Match in progress.' : room?.status === 'finished' || room?.status === 'draw' ? 'Match complete.' : 'You’re in the room.'}</h2><p>Share the code with one opponent. Room state is saved by the backend.</p></div><div className="room-code-box"><small>ROOM CODE</small><b>{displayRoomCode || '———'}</b></div></div>
            {roomLoading && !room && <p className="lobby-message">Loading room…</p>}
            {(roomError || error) && <p className="form-error lobby-error">{error || roomError}</p>}
            {room && <div className="lobby-grid">
              <div className="lobby-players">
                <div className="lobby-player"><span className="lobby-avatar host-avatar">{(players.find((player) => player.color === 'red')?.username || 'H')[0].toUpperCase()}</span><div><b>{players.find((player) => player.color === 'red')?.username || 'Host'}</b><small><i className="connection-dot connected" /> Player 1 · red</small></div><span className="host-tag">HOST</span></div>
                <div className={`lobby-player ${players.some((player) => player.color === 'black') ? '' : 'waiting'}`}><span className="lobby-avatar guest-avatar">{(players.find((player) => player.color === 'black')?.username || '?')[0].toUpperCase()}</span><div><b>{players.find((player) => player.color === 'black')?.username || 'Waiting for opponent'}</b><small>{players.some((player) => player.color === 'black') ? <><i className="connection-dot connected" /> Player 2 · black</> : <><i className="connection-dot waiting-dot" /> Share the room code to join</>}</small></div><span className={`connection-label ${players.some((player) => player.color === 'black') ? 'is-connected' : ''}`}>{players.some((player) => player.color === 'black') ? 'JOINED' : 'WAITING'}</span></div>
                <button className="demo-connect" onClick={copyInvite}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Invitation link copied' : 'Copy invitation link'}</button>
                <div className="room-connection"><i className={`connection-dot ${connected ? 'connected' : 'waiting-dot'}`} />{connected ? 'Live connection active' : 'Reconnecting · room refresh is active'}</div>
              </div>
              <aside className="lobby-options"><div className="lobby-option-title"><span className="eyebrow">MATCH SETTINGS</span><span className="mock-tag">{getModeLabel(room.mode, modes)}</span></div><div className="lobby-readonly"><span>TURN TIMER</span><b>{room.turn_seconds ? `${room.turn_seconds} seconds` : 'No timer'}</b></div><div className="lobby-readonly"><span>YOUR SIDE</span><b>{roomSession.color === 'red' ? 'Red · host' : 'Black · guest'}</b></div>{room.status === 'waiting' ? <button className="button button-primary button-full" disabled={!canStart || busy} onClick={handleStart}>{busy ? 'Starting…' : players.length < 2 ? 'Waiting for opponent' : roomSession.color === 'red' ? 'Start match' : 'Waiting for host'} <ArrowRight size={17} /></button> : <button className="button button-primary button-full" onClick={handleResume}>{room.status === 'active' ? 'Open match' : 'View result'} <ArrowRight size={17} /></button>}<button className="button button-outline button-full room-leave-button" disabled={busy} onClick={handleLeave}><WifiOff size={15} />{room.status === 'waiting' ? (roomSession.color === 'red' ? 'Cancel room' : 'Leave room') : 'Leave room'}</button><p className="lobby-start-note">{room.status === 'waiting' ? 'Only the host can start after both players have joined.' : 'You can reopen this room after a refresh.'}</p></aside>
            </div>}
          </section>
        )}
      </main>
    </>
  )
}
