import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Clock3, Gauge, Shield, Users } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'
import { GAME_MODES, getGameModes } from '../services/gameApi.js'
import { getModeDescription, getModeLabel } from '../data/gameModes.js'
import { isSupabaseConfigured } from '../config/supabase.js'

const fallbackModes = GAME_MODES.map((id, sort_order) => ({ id, sort_order }))
const timerOptions = [15, 30, 60, 0]

export default function LocalSetupPage() {
  const navigate = useNavigate()
  const [players, setPlayers] = useState(['Player 1', 'Player 2'])
  const [mode, setMode] = useState('ipl')
  const [timer, setTimer] = useState(30)
  const [modes, setModes] = useState(isSupabaseConfigured ? [] : fallbackModes)
  const [modeLoading, setModeLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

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
    return () => { active = false }
  }, [])

  const setName = (index, name) => setPlayers((current) => current.map((value, i) => (i === index ? name : value)))
  const start = (event) => {
    event.preventDefault()
    if (!isSupabaseConfigured) {
      setError('Add the Supabase URL and publishable key to .env.local, then restart Vite.')
      return
    }
    if (!modes.some((item) => item.id === mode)) {
      setError('Choose a game mode returned by the backend.')
      return
    }
    setLoading(true)
    setError('')
    navigate('/game', { state: { type: 'local', mode, timer, players: players.map((name, index) => name.trim() || `Player ${index + 1}`) } })
  }

  const selectedModeLabel = getModeLabel(mode, modes)

  return (
    <>
      <SiteHeader />
      <main className="inner-page container setup-page">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to home</Link>
        <div className="page-intro"><span className="eyebrow"><Users size={14} /> LOCAL MULTIPLAYER</span><h1>Set up your match.</h1><p>Choose a cricket mode and take turns on one device.</p></div>
        <form className="setup-layout" onSubmit={start}>
          <div className="setup-main">
            <section className="form-panel">
              <div className="panel-title"><div><span className="panel-index">01</span><div><h2>Who's playing?</h2><p>Choose scoreboard names.</p></div></div><Users size={18} /></div>
              <div className="player-input-grid">
                {[0, 1].map((index) => <label className={`player-name-card player-name-card-${index}`} key={index}><span className="player-badge">0{index + 1}</span><span className="input-label">PLAYER {index + 1}</span><input maxLength={30} value={players[index]} onChange={(event) => setName(index, event.target.value)} placeholder={`Player ${index + 1}`} /></label>)}
              </div>
            </section>
            <section className="form-panel">
              <div className="panel-title"><div><span className="panel-index">02</span><div><h2>Match settings</h2><p>These options are supported by the game backend.</p></div></div><Gauge size={18} /></div>
              <div className="settings-grid local-settings-grid">
                <label className="field-label">CRICKET MODE<select value={mode} onChange={(event) => setMode(event.target.value)}>{modes.map((item) => <option key={item.id} value={item.id}>{getModeLabel(item.id, modes)}</option>)}</select><small>{getModeDescription(mode)}</small></label>
                <fieldset className="choice-field"><legend><Clock3 size={14} /> LOCAL TURN TIMER</legend><div className="choice-row">{timerOptions.map((seconds) => <button type="button" key={seconds} className={`choice-button ${timer === seconds ? 'is-active' : ''}`} onClick={() => setTimer(seconds)}>{seconds === 0 ? 'OFF' : `${seconds}s`}</button>)}</div><small className="timer-note">Local countdown runs in this browser.</small></fieldset>
              </div>
              {error && <p className="form-error setup-form-error">{error}</p>}
            </section>
          </div>
          <aside className="setup-summary">
            <div className="summary-top"><span className="eyebrow">MATCH PREVIEW</span><span className="summary-status"><i /> READY</span></div>
            <div className="summary-versus"><div><span className="summary-player-dot dot-one">01</span><b>{players[0] || 'Player 1'}</b></div><span className="versus-label">VS</span><div><span className="summary-player-dot dot-two">02</span><b>{players[1] || 'Player 2'}</b></div></div>
            <div className="summary-meta"><div><span>MODE</span><b>{selectedModeLabel}</b></div><div><span>TURN TIMER</span><b>{timer ? `${timer} seconds` : 'No timer'}</b></div><div><span>GRID</span><b>Generated by Supabase</b></div></div>
            <button className="button button-primary button-full" type="submit" disabled={loading || modeLoading || (isSupabaseConfigured && !modes.length)}>{loading || modeLoading ? 'Loading match options…' : <>Start match <ArrowRight size={17} /></>}</button>
            <p className="summary-note"><Shield size={14} /> Local turns · Shared screen · Backend validated</p>
          </aside>
        </form>
      </main>
    </>
  )
}
