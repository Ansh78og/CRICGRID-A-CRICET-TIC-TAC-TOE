import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Clock3, Flag, Flame, Info, Wifi } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import SiteHeader from '../components/SiteHeader.jsx'
import GameBoard from '../components/GameBoard.jsx'
import AnswerFeedback from '../components/AnswerFeedback.jsx'
import { createFeedback, getCriteriaText } from '../utils/answerFeedback.js'
import '../ai.css'
import PlayerSearchModal from '../components/PlayerSearchModal.jsx'
import useOnlineRoom from '../hooks/useOnlineRoom.js'
import { CricketGame, ensureAuthentication, reconnectToRoom, resignMatch, submitOnlineMove } from '../services/gameApi.js'
import { formatTimer, getRemainingSeconds, expireTurn } from '../services/timerService.js'
import { getModeLabel } from '../data/gameModes.js'
import { isSupabaseConfigured } from '../config/supabase.js'
import { readOnlineSession, writeOnlineSession, writeLastResult } from '../utils/storage.js'

export default function GamePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const routeState = location.state
  const savedRoom = readOnlineSession()
  const isOnline = routeState?.type === 'online' || (!routeState && Boolean(savedRoom?.roomId))
  const localConfig = routeState?.type === 'local' ? routeState : null
  const onlineSession = isOnline ? savedRoom : null
  const roomId = onlineSession?.roomId
  const [onlineColor, setOnlineColor] = useState(onlineSession?.color || null)
  const [localState, setLocalState] = useState(null)
  const [localLoading, setLocalLoading] = useState(!isOnline)
  const [localError, setLocalError] = useState('')
  const [selection, setSelection] = useState(null)
  const [toast, setToast] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [busy, setBusy] = useState(false)
  const [localSeconds, setLocalSeconds] = useState(localConfig?.timer || 0)
  const [, setClockTick] = useState(Date.now())
  const localGameRef = useRef(null)
  const timeoutTurnRef = useRef(null)
  const movedResultRef = useRef(false)

  const { room, players: onlinePlayers, loading: onlineLoading, error: onlineError, connection, serverOffset, refresh } = useOnlineRoom(roomId, isOnline && Boolean(roomId))

  useEffect(() => {
    if (!isOnline || !roomId || onlineColor || !isSupabaseConfigured) return
    let active = true
    const restore = async () => {
      const user = await ensureAuthentication()
      const restored = await reconnectToRoom(roomId)
      const own = restored.players.find((player) => player.user_id === user.id)
      if (active && own?.color) {
        setOnlineColor(own.color)
        writeOnlineSession({ ...onlineSession, color: own.color })
      }
    }
    restore().catch((err) => active && setLocalError(err.message))
    return () => { active = false }
  }, [isOnline, roomId, onlineColor])

  useEffect(() => {
    if (isOnline || !localConfig) return
    let active = true
    movedResultRef.current = false
    setLocalLoading(true)
    setLocalError('')
    const game = new CricketGame()
    localGameRef.current = game
    game.startGame(localConfig.mode, localConfig.players?.[0], localConfig.players?.[1]).then((state) => {
      if (active) {
        setLocalState(state)
        setLocalSeconds(localConfig.timer || 0)
        setLocalLoading(false)
      }
    }).catch((err) => {
      if (active) {
        setLocalError(err.message || 'Could not start the local match.')
        setLocalLoading(false)
      }
    })
    return () => { active = false }
  }, [isOnline, localConfig?.mode, localConfig?.players?.[0], localConfig?.players?.[1], localConfig?.timer])

  useEffect(() => {
    if (!isOnline || !room || room.status !== 'active' || !room.turn_seconds) return undefined
    const interval = window.setInterval(() => setClockTick(Date.now()), 250)
    return () => window.clearInterval(interval)
  }, [isOnline, room?.status, room?.turn_seconds, room?.turn_started_at])

  const onlineSeconds = isOnline && room ? getRemainingSeconds(room, serverOffset) : null
  const timerExpiredAt = isOnline && room?.status === 'active' && room.turn_seconds > 0 && onlineSeconds === 0 ? room.turn_started_at : null

  useEffect(() => {
    if (!timerExpiredAt || !roomId || timeoutTurnRef.current === timerExpiredAt) return
    timeoutTurnRef.current = timerExpiredAt
    expireTurn(roomId, timerExpiredAt).then(() => refresh(true)).catch(() => refresh(true))
  }, [timerExpiredAt, roomId, refresh])

  useEffect(() => {
    if (!isOnline || !room || !['finished', 'draw'].includes(room.status) || movedResultRef.current) return
    movedResultRef.current = true
    navigate('/results', { state: { type: 'online', roomId: room.id } })
  }, [isOnline, room?.status, room?.id, navigate])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    if (!feedback) return
    const timeout = window.setTimeout(() => setFeedback(null), 2000)
    return () => window.clearTimeout(timeout)
  }, [feedback])

  const gameState = isOnline ? room : localState
  const isLoading = isOnline ? onlineLoading : localLoading
  const error = onlineError || localError
  const players = isOnline ? onlinePlayers : []
  const playerNames = isOnline
    ? { red: players.find((player) => player.color === 'red')?.username || 'Player 1', black: players.find((player) => player.color === 'black')?.username || 'Player 2' }
    : localState?.players || { red: localConfig?.players?.[0] || 'Player 1', black: localConfig?.players?.[1] || 'Player 2' }
  const currentColor = isOnline ? room?.current_player : localState?.currentPlayer
  const activeName = playerNames[currentColor] || 'Waiting for player'
  const scores = ['red', 'black'].map((owner) => (gameState?.board || []).filter((cell) => cell?.owner === owner).length)
  const mode = isOnline ? room?.mode || onlineSession?.mode : localConfig?.mode
  const status = gameState?.status
  const canMove = status === 'active' && (!isOnline || Boolean(onlineColor && room?.current_player === onlineColor))
  const board = gameState?.board || Array(9).fill(null)
  const winningCells = isOnline ? room?.winning_cells || [] : localState?.winningCells || []
  const usedPlayerIds = isOnline ? room?.used_players || [] : localState?.usedPlayers || []
  const secondsLeft = isOnline
    ? (room?.turn_seconds ? onlineSeconds : Infinity)
    : (localConfig?.timer ? localSeconds : Infinity)
  const timerText = secondsLeft === null ? '--:--' : Number.isFinite(secondsLeft) ? formatTimer(secondsLeft) : '∞'

  const onSelectSquare = (index, rowCriterion, columnCriterion) => {
    if (!canMove) return
    setToast(null)
    setSelection({ index, rowCriterion, columnCriterion })
  }

  const completeLocalRound = (state) => {
    if (!['finished', 'draw'].includes(state.status)) return
    movedResultRef.current = true
    writeLastResult({ type: 'local', mode, timer: localConfig?.timer || 0, players: state.players, state })
    navigate('/results', { state: { type: 'local' } })
  }

  const handleConfirm = async (player) => {
    if (!selection || busy) return
    setBusy(true)
    try {
      if (isOnline) {
        // Online validity and turn ownership are decided only by the backend.
        const result = await submitOnlineMove(room.id, selection.index, player.id, room.turn_started_at)

        if (result.success !== false && typeof result.correct === "boolean") {
          setFeedback(createFeedback({
            type: result.correct ? "correct" : "wrong",
            actor: playerNames[currentColor],
            player,
            criteria: getCriteriaText(gameState.grid, selection.index),
            message: result.correct ? "Square claimed!" : "Incorrect answer. Turn lost."
          }))
        }
        setSelection(null)
        setToast({ tone: result.correct ? 'correct' : 'wrong', text: result.message || (result.correct ? 'Square claimed.' : 'Incorrect answer. Turn lost.') })
        const updated = await refresh(true)
        const latestRoom = updated?.room
        if (latestRoom && ['finished', 'draw'].includes(latestRoom.status)) {
          movedResultRef.current = true
          navigate('/results', { state: { type: 'online', roomId: latestRoom.id } })
        }
      } else {
        const result = await localGameRef.current.submitMove(selection.index, player.id)
        const nextState = result.state || localGameRef.current.getState()
        setSelection(null)
        if (!result.success) {
          setToast({ tone: 'wrong', text: result.message || 'This move could not be submitted.' })
          return
        }
        if (typeof result.correct === "boolean") {
          setFeedback(createFeedback({
            type: result.correct ? "correct" : "wrong",
            actor: playerNames[currentColor],
            player,
            criteria: getCriteriaText(gameState.grid, selection.index),
            message: result.correct ? "Square claimed!" : "Incorrect answer. Turn lost."
          }))
        }

        setLocalState(nextState)
        setLocalSeconds(localConfig.timer || 0)
        setToast({ tone: result.correct ? 'correct' : 'wrong', text: result.message })
        completeLocalRound(nextState)
      }
    } catch (err) {
      setSelection(null)
      setToast({ tone: 'wrong', text: err.message || 'Move failed. Refreshing the match state.' })
      if (isOnline) await refresh(true)
      else if (localGameRef.current) setLocalState(localGameRef.current.getState())
    } finally { setBusy(false) }
  }

  const resign = async () => {
    if (!isOnline || !room || !window.confirm('Resign this match? Your opponent will win.')) return
    setBusy(true)
    try {
      await resignMatch(room.id)
      await refresh(true)
    } catch (err) { setLocalError(err.message || 'Could not resign.') }
    finally { setBusy(false) }
  }

  const localTimeoutToken = `${localState?.currentPlayer}:${localState?.history?.length}`
  useEffect(() => {
    if (isOnline || !localState || localState.status !== 'active' || !localConfig?.timer) return undefined
    let expired = false
    const startedAt = Date.now()
    setLocalSeconds(localConfig.timer)
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, localConfig.timer - Math.floor((Date.now() - startedAt) / 1000))
      setLocalSeconds(remaining)
      if (remaining === 0 && !expired && localTimeoutToken !== timeoutTurnRef.current) {
        expired = true
        timeoutTurnRef.current = localTimeoutToken
        const result = localGameRef.current?.skipTurn()
        if (result?.success) {
          setLocalState(result.state)
          setToast({ tone: 'neutral', text: `${playerNames[currentColor]} ran out of time. Turn passed.` })
        }
      }
    }, 200)
    return () => window.clearInterval(interval)
  }, [isOnline, localState?.currentPlayer, localState?.history?.length, localState?.status, localConfig?.timer])

  if (!isOnline && !localConfig) return <Navigate to="/local" replace />
  if (isOnline && !roomId) return <Navigate to="/online" replace />

  return (
    <>
      <SiteHeader />
      <main className="inner-page container game-page">
        <div className="game-page-top"><Link className="back-link" to={isOnline ? '/online' : '/local'}><ArrowLeft size={16} /> Match setup</Link><div className={`game-mode-tag ${isOnline ? 'online-tag' : ''}`}>{isOnline ? <Wifi size={13} /> : <span className="users-mark">2P</span>} {isOnline ? 'ONLINE ROOM' : 'LOCAL MATCH'}{isOnline && room?.room_code && <span>· {room.room_code}</span>}</div></div>
        <div className="game-title-row"><div><span className="eyebrow"><Flame size={14} /> {getModeLabel(mode)}</span><h1>Game board<span className="title-period">.</span></h1></div><div className="round-pill"><span>STATUS</span><b>{status || (isLoading ? '…' : '—')}</b></div></div>

        {error && <div className="backend-inline-error">{error}</div>}
        {isLoading ? <section className="game-board-panel loading-panel">Loading the game from Supabase…</section> : gameState?.grid ? <div className="game-layout">
          <section className="game-board-panel">
            <div className="match-scorebar">
              <div className={`score-player ${currentColor === 'red' ? 'is-active score-active-0' : ''}`}><span className="score-player-number number-0">01</span><span className="score-player-text"><b>{playerNames.red}</b><small>{scores[0]} {scores[0] === 1 ? 'square' : 'squares'}</small></span><strong className="score-value">{scores[0]}</strong></div>
              <div className="score-middle"><div className={`game-timer ${secondsLeft <= 5 && Number.isFinite(secondsLeft) ? 'timer-warning' : ''}`}><Clock3 size={14} />{timerText}</div><span>{isOnline ? `MATCH ${room?.match_number || 1}` : 'LOCAL'}</span></div>
              <div className={`score-player ${currentColor === 'black' ? 'is-active score-active-1' : ''}`}><span className="score-player-number number-1">02</span><span className="score-player-text"><b>{playerNames.black}</b><small>{scores[1]} {scores[1] === 1 ? 'square' : 'squares'}</small></span><strong className="score-value">{scores[1]}</strong></div>
            </div>
            <div className={`turn-banner turn-${currentColor === 'black' ? 1 : 0}`}><span><i className="turn-pulse" />{status === 'active' ? `${activeName.toUpperCase()}'S TURN` : status?.toUpperCase() || 'LOADING'}</span><span className="turn-timer-small">{Number.isFinite(secondsLeft) ? `${secondsLeft}s` : 'NO TIMER'}</span></div>
            <GameBoard grid={gameState.grid} board={board} currentPlayer={currentColor} winningCells={winningCells} canMove={canMove} onSelectSquare={onSelectSquare} />
          </section>
          <aside className="game-side-panel">
            <div className="side-card side-player-card"><span className="eyebrow">{isOnline && !canMove ? 'OPPONENT AT THE CREASE' : 'AT THE CREASE'}</span><div className="at-crease-player"><span className={`crease-avatar crease-${currentColor === 'black' ? 1 : 0}`}>{(activeName[0] || 'P').toUpperCase()}</span><div><small>UP NEXT</small><b>{activeName}</b></div></div><div className="side-divider" /><p>Choose a square, search the cricket catalog, and submit a player who fits both criteria.</p></div>
            <div className="side-card"><div className="side-card-title"><Info size={15} /><b>Quick rules</b></div><ul className="quick-rules"><li><span>01</span> Match both criteria.</li><li><span>02</span> One cricketer per match.</li><li><span>03</span> Wrong answer loses turn.</li><li><span>04</span> Three in a line wins.</li></ul></div>
            <div className="side-match-info"><span className="eyebrow">MATCH INFO</span><div><span>Mode</span><b>{getModeLabel(mode)}</b></div><div><span>Timer</span><b>{isOnline ? (room?.turn_seconds ? `${room.turn_seconds}s` : 'Unlimited') : (localConfig?.timer ? `${localConfig.timer}s` : 'Unlimited')}</b></div>{isOnline && <div className="room-connection"><i className={`connection-dot ${connection === 'SUBSCRIBED' ? 'connected' : 'waiting-dot'}`} />{connection === 'SUBSCRIBED' ? 'Live updates' : 'Polling for updates'}</div>}</div>
            {isOnline ? <button className="quit-link quit-button" disabled={busy} onClick={resign}><Flag size={14} /> Resign match</button> : <Link to="/" className="quit-link"><Flag size={14} /> Leave match</Link>}
          </aside>
        </div> : <section className="game-board-panel loading-panel">The game grid is unavailable. {localError || 'Return to setup and try again.'}</section>}

        {toast && !feedback && <motion.div className={`game-toast toast-${toast.tone}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><span>{toast.tone === 'correct' ? '✓' : toast.tone === 'wrong' ? '!' : '◷'}</span>{toast.text}</motion.div>}
        <AnswerFeedback feedback={feedback} />

        <PlayerSearchModal open={Boolean(selection)} selection={selection} usedPlayerIds={usedPlayerIds} busy={busy} onClose={() => setSelection(null)} onConfirm={handleConfirm} />
      </main>
    </>
  )
}
