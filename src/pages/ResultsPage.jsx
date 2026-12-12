import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Award, House, RotateCcw, Trophy } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import SiteHeader from '../components/SiteHeader.jsx'
import PlayerAvatar from '../components/PlayerAvatar.jsx'
import useOnlineRoom from '../hooks/useOnlineRoom.js'
import { requestRematch } from '../services/roomService.js'
import { getModeLabel } from '../data/gameModes.js'
import { readLastResult, readOnlineSession, clearLastResult } from '../utils/storage.js'

export default function ResultsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const routeState = location.state
  const savedRoom = readOnlineSession()
  const isOnline = routeState?.type === 'online' || (!routeState && Boolean(savedRoom?.roomId))
  const roomId = routeState?.roomId || savedRoom?.roomId
  const localResult = !isOnline ? readLastResult() : null
  const { room, players, loading, error, connection, refresh } = useOnlineRoom(roomId, isOnline && Boolean(roomId))
  const [rematchBusy, setRematchBusy] = useState(false)
  const [rematchMessage, setRematchMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const waitingForRematch = useRef(false)

  useEffect(() => {
    if (waitingForRematch.current && room?.status === 'active') {
      waitingForRematch.current = false
      navigate('/game', { state: { type: 'online' } })
    }
  }, [room?.status, navigate])

  if (isOnline && !roomId) return <Navigate to="/online" replace />
  if (!isOnline && !localResult) return <Navigate to="/" replace />
  if (isOnline && !room && !loading && !error) return <Navigate to="/online" replace />
  if (isOnline && room?.status === 'active') return <Navigate to="/game" state={{ type: 'online' }} replace />
  if (isOnline && room?.status === 'waiting') return <Navigate to="/online" replace />

  const board = isOnline ? room?.board || [] : localResult?.state?.board || []
  const winningCells = isOnline ? room?.winning_cells || [] : localResult?.state?.winningCells || []
  const onlineNames = {
    red: players.find((player) => player.color === 'red')?.username || 'Player 1',
    black: players.find((player) => player.color === 'black')?.username || 'Player 2',
  }
  const localNames = localResult?.players || { red: 'Player 1', black: 'Player 2' }
  const names = isOnline ? onlineNames : localNames
  const winnerColor = isOnline ? room?.winner : localResult?.state?.winner
  const isDraw = (isOnline ? room?.status : localResult?.state?.status) === 'draw' || (!winnerColor && (isOnline ? room?.status === 'finished' : localResult?.state?.status === 'finished'))
  const winnerName = winnerColor ? names[winnerColor] : null
  const scores = ['red', 'black'].map((owner) => board.filter((cell) => cell?.owner === owner).length)
  const winningPlayers = winningCells.map((index) => board[index]).filter(Boolean)
  const mode = isOnline ? room?.mode || savedRoom?.mode : localResult?.mode

  const rematch = async () => {
    if (!isOnline) {
      clearLastResult()
      navigate('/game', { state: { type: 'local', mode: localResult.mode, timer: localResult.timer, players: [localNames.red, localNames.black] } })
      return
    }
    if (!room) return
    setRematchBusy(true)
    setActionError('')
    try {
      const result = await requestRematch(room.id)
      if (result.started) {
        await refresh(true)
        navigate('/game', { state: { type: 'online' } })
      } else {
        waitingForRematch.current = true
        setRematchMessage('Rematch requested. Waiting for your opponent to agree…')
      }
    } catch (err) {
      setActionError(err.message || 'Could not request a rematch.')
    } finally { setRematchBusy(false) }
  }

  return (
    <>
      <SiteHeader />
      <main className="inner-page container results-page">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Home</Link>
        <motion.section className="results-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="results-glow" />
          {isOnline && loading && !room ? <div className="results-heading"><span className="eyebrow">LOADING MATCH RESULT</span></div> : <>
            <div className="results-heading"><span className="eyebrow"><Trophy size={14} /> {isOnline ? `MATCH ${room?.match_number || 1} COMPLETE` : 'MATCH COMPLETE'}</span><div className="trophy-mark"><Trophy size={27} /></div>
              {isDraw ? <><h1>It's a draw.</h1><p>All nine squares are claimed. Well played by both sides.</p></> : <><h1>{room?.end_reason === 'resignation' ? 'Match conceded.' : 'Grid claimed.'}</h1><p><b>{winnerName}</b> takes the match.</p></>}
            </div>
            <div className="results-scoreboard">
              {['red', 'black'].map((color, index) => <div className={`result-score ${winnerColor === color ? 'result-winner' : ''}`} key={color}><span className={`result-player-num num-${index}`}>0{index + 1}</span><div><small>{winnerColor === color ? 'WINNER' : `PLAYER ${index + 1} · ${color.toUpperCase()}`}</small><b>{names[color]}</b><em>{scores[index]} claimed {scores[index] === 1 ? 'square' : 'squares'}</em></div><strong>{scores[index]}</strong></div>)}
            </div>
            <div className="winning-combo"><div className="combo-heading"><span className="eyebrow">{winningPlayers.length ? 'WINNING LINEUP' : 'MATCH SUMMARY'}</span><span>{winningPlayers.length ? 'THREE CRICKETERS · ONE LINE' : 'ROUND SUMMARY'}</span></div>
              {winningPlayers.length ? <div className="combo-players">{winningPlayers.map((player, index) => <div className="combo-player" key={`${player.playerId || player.id}-${index}`}><span className="combo-number">0{index + 1}</span><div className="combo-portrait"><PlayerAvatar player={{ id: player.playerId || player.id, name: player.name, image_url: player.image_url }} /></div><b>{player.name}</b></div>)}</div> : <p className="draw-copy">{room?.end_reason === 'resignation' ? 'The opponent won by resignation.' : 'Start a rematch to settle the grid.'}</p>}
            </div>
            {isOnline && <div className="series-score"><span>MODE · CONNECTION</span><b>{getModeLabel(mode)} · {connection === 'SUBSCRIBED' ? 'Live' : 'Reconnecting'}</b></div>}
            {(rematchMessage || actionError || error) && <p className={actionError || error ? 'form-error results-message' : 'results-message'}>{actionError || error || rematchMessage}</p>}
            <div className="results-actions"><button className="button button-primary button-large" onClick={rematch} disabled={rematchBusy || !room && isOnline}>{rematchBusy ? 'Sending…' : rematchMessage ? 'Rematch requested' : <><RotateCcw size={16} /> Rematch</>}</button><Link className="button button-outline button-large" to="/"><House size={16} /> Return home</Link></div>
            <div className="results-bottom"><span><Award size={14} /> CRICGRID · {getModeLabel(mode)}</span><span>{isOnline ? `MATCH ${String(room?.match_number || 1).padStart(2, '0')}` : 'LOCAL MATCH'}</span></div>
          </>}
        </motion.section>
      </main>
    </>
  )
}
