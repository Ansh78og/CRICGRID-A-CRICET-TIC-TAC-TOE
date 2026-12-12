import { useEffect, useRef, useState } from 'react'
import { Trophy, ArrowRight, RotateCcw } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import SiteHeader from '../components/SiteHeader.jsx'
import { campaignRequest } from '../services/aiApi.js'
import '../ai.css'

export default function AIResultsPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const [campaign, setCampaign] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)

  const campaignId = location.state?.campaignId

  useEffect(() => {
    let mounted = true

    if (!campaignId) {
      navigate('/campaign', { replace: true })
      return
    }

    campaignRequest('state', { campaignId })
      .then(data => {
        if (mounted) setCampaign(data)
      })
      .catch(err => {
        if (mounted) setError(err.message)
      })

    return () => { mounted = false }
  }, [campaignId, navigate])

  const state = campaign?.state
  const progress = state?.progress
  const result = state?.lastResult

  async function next() {
    if (!campaign || lock.current) return

    lock.current = true
    setBusy(true)
    setError('')

    try {
      const data = await campaignRequest('next', {
        campaignId: campaign.campaignId,
        version: campaign.version
      })

      navigate('/campaign/game', {
        replace: true,
        state: { campaignId: data.campaignId }
      })
    } catch (err) {
      setError(err.message)

      try {
        setCampaign(await campaignRequest('state', {
          campaignId: campaign.campaignId
        }))
      } catch {}
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  return (
    <>
      <SiteHeader />

      <motion.main
        className="container inner-page ai-results-page"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        {error && (
          <div className="backend-inline-error">{error}</div>
        )}

        {!state ? (
          <p>{error ? 'Unable to load results.' : 'Loading results...'}</p>
        ) : (
          <section className="ai-panel ai-result-panel">

            <Trophy size={52} />

            <span className="eyebrow">ENDLESS CHALLENGE</span>

            <h1>
              {result === 'win'
                ? 'Level complete'
                : result === 'draw'
                  ? 'Match drawn'
                  : result === 'loss'
                    ? 'Game over'
                    : 'Campaign'}
              <span className="title-period">.</span>
            </h1>

            <p>
              {result === 'win'
                ? 'The next challenge awaits.'
                : result === 'draw'
                  ? 'Try this level again with a fresh grid.'
                  : result === 'loss'
                    ? 'Every legend comes back stronger.'
                    : 'Continue your current match.'}
            </p>

            <div className="ai-stat-grid">
              <div className="ai-stat">
                <span>LEVEL REACHED</span>
                <strong>{progress.highestLevel}</strong>
              </div>

              <div className="ai-stat">
                <span>TOTAL SCORE</span>
                <strong>{progress.score}</strong>
              </div>

              <div className="ai-stat">
                <span>ACCURACY</span>
                <strong>{progress.accuracy}%</strong>
              </div>
            </div>

            {['win', 'draw'].includes(result) ? (
              <button
                className="button button-primary"
                disabled={busy}
                onClick={next}
              >
                {busy
                  ? 'Generating grid...'
                  : result === 'win'
                    ? `Start Level ${progress.currentLevel}`
                    : 'Replay Level'}

                <ArrowRight size={18} />
              </button>
            ) : result === 'loss' ? (
              <Link className="button button-primary" to="/campaign">
                <RotateCcw size={18} /> Play again
              </Link>
            ) : (
              <Link
                className="button button-primary"
                to="/campaign/game"
                state={{ campaignId }}
              >
                Continue campaign
              </Link>
            )}

            <Link className="button button-outline" to="/leaderboard">
              View Leaderboard
            </Link>

            <Link className="button button-outline" to="/">
              Main menu
            </Link>

          </section>
        )}
      </motion.main>
    </>
  )
}