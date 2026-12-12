import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Brain, Trophy, Infinity as InfinityIcon, Zap } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import SiteHeader from '../components/SiteHeader.jsx'
import { campaignRequest } from '../services/aiApi.js'
import '../ai.css'

export default function AISetupPage() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [active, setActive] = useState(null)
  const [best, setBest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)

  useEffect(() => {
    let mounted = true

    async function load() {
      try {
        const campaign = await campaignRequest('resume')
        const records = await campaignRequest('personal_best')

        if (mounted) {
          setActive(campaign)
          setBest(records)
        }
      } catch (err) {
        if (mounted) setError(err.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()

    return () => { mounted = false }
  }, [])

  async function start() {
    if (lock.current) return
    lock.current = true

    setBusy(true)
    setError('')

    try {
      const campaign = await campaignRequest('start', {
        playerName: name.trim() || 'Player'
      })

      navigate('/campaign/game', {
        state: { campaignId: campaign.campaignId }
      })
    } catch (err) {
      setError(err.message)
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  async function restart() {
    if (!active || lock.current) return

    if (!window.confirm('Abandon your current campaign?')) return

    lock.current = true
    setBusy(true)
    setError('')

    try {
      await campaignRequest('abandon', {
        campaignId: active.campaignId,
        version: active.version
      })

      setActive(null)
    } catch (err) {
      setError(err.message)
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  return (
    <>
      <SiteHeader />

      <motion.main
        className="container inner-page ai-setup-page"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Link className="back-link" to="/play">
          <ArrowLeft size={16} /> Choose mode
        </Link>

        <div className="ai-page-heading">
          <span className="eyebrow">SINGLE PLAYER CAMPAIGN</span>
          <h1>Test your knowledge<span className="title-period">.</span></h1>
          <p>How far can you go against CRICGRID AI?</p>
        </div>

        <div className="ai-setup-layout">

          <section className="ai-panel">
            <Brain size={34} />

            <h2>Endless Challenge</h2>

            <p>
              Win a match to unlock the next level.
              Every level brings a new cricket grid and a stronger opponent.
            </p>

            <div className="ai-feature-row">
              <InfinityIcon size={20} /> Unlimited levels
            </div>

            <div className="ai-feature-row">
              <Zap size={20} /> Progressive AI difficulty
            </div>

            <div className="ai-feature-row">
              <Trophy size={20} /> Beat your personal best
            </div>

            {error && (
              <div className="backend-inline-error">{error}</div>
            )}

            {loading ? (
              <p>Loading campaign...</p>
            ) : active ? (
              <>
                <button
                  className="button button-primary"
                  disabled={busy}
                  onClick={() => navigate('/campaign/game', {
                    state: { campaignId: active.campaignId }
                  })}
                >
                  Resume Level {active.state.progress.currentLevel}
                </button>

                <button
                  className="button button-outline"
                  disabled={busy}
                  onClick={restart}
                >
                  Abandon campaign
                </button>
              </>
            ) : (
              <>
                <label className="ai-input-label">
                  PLAYER NAME
                  <input
                    className="ai-name-input"
                    value={name}
                    maxLength={40}
                    placeholder="Enter your name"
                    onChange={e => setName(e.target.value)}
                  />
                </label>

                <button
                  className="button button-primary"
                  disabled={busy}
                  onClick={start}
                >
                  {busy ? 'Generating grid...' : 'Start Campaign'}
                </button>
              </>
            )}
          </section>

          <aside className="ai-panel">
            <span className="eyebrow">YOUR RECORDS</span>
            <h2>Personal best</h2>
         <Link className="button button-outline" to="/leaderboard">
           Global Leaderboard
         </Link>

            <div className="ai-record">
              <span>Highest level</span>
              <strong>{best?.highestLevel || 0}</strong>
            </div>

            <div className="ai-record">
              <span>Highest score</span>
              <strong>{best?.highestScore || 0}</strong>
            </div>

            <div className="ai-record">
              <span>Best streak</span>
              <strong>{best?.bestStreak || 0}</strong>
            </div>
          </aside>

        </div>
      </motion.main>
    </>
  )
}