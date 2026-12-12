import { useEffect, useState } from 'react'
import {
  Trophy,
  Medal,
  Crown,
  ArrowLeft,
  ArrowRight,
  RefreshCw
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SiteHeader from '../components/SiteHeader.jsx'
import { fetchLeaderboard } from '../services/leaderboardApi.js'
import '../leaderboard.css'

export default function LeaderboardPage() {

  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {

    let active = true

    setLoading(true)
    setError('')

    fetchLeaderboard()
      .then(data => {
        if (active) setEntries(data)
      })
      .catch(err => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }

  }, [refresh])

  const podium = entries.slice(0, 3)

  return (
    <>
      <SiteHeader />

      <motion.main
        className="container inner-page leaderboard-page"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
      >

        <Link className="back-link" to="/play">
          <ArrowLeft size={16} /> Choose mode
        </Link>

        <div className="leaderboard-heading">

          <span className="eyebrow">
            <Trophy size={16} /> CAMPAIGN RANKINGS
          </span>

          <h1>
            Hall of legends<span className="title-period">.</span>
          </h1>

          <p>
            The best cricket minds. One global leaderboard.
          </p>

          <span className="leaderboard-season">
            ALL TIME - ENDLESS CAMPAIGN
          </span>

        </div>

        {error && (
          <div className="backend-inline-error">{error}</div>
        )}

        {loading ? (
          <div className="ai-panel">Loading rankings...</div>
        ) : !entries.length ? (

          <div className="ai-panel leaderboard-empty">

            <Trophy size={48} />

            <h2>
              {error ? 'Rankings unavailable' : 'Become the first legend'}
            </h2>

            <p>
              Win your first campaign level to earn your place.
            </p>

            <Link className="button button-primary" to="/campaign">
              Start Campaign <ArrowRight size={18} />
            </Link>

          </div>

        ) : (

          <>

            <div className="leaderboard-podium">

              {podium.map(entry => (

                <motion.article
                  key={entry.rank}
                  className={`podium-card podium-${entry.rank}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: entry.rank * .1 }}
                >

                  {entry.rank === 1
                    ? <Crown size={34} />
                    : <Medal size={30} />}

                  <span className="podium-rank">
                    #{entry.rank}
                  </span>

                  <h2>{entry.playerName}</h2>

                  <strong>LEVEL {entry.highestLevel}</strong>

                  <p>{entry.score.toLocaleString()} POINTS</p>

                </motion.article>

              ))}

            </div>

            <div className="leaderboard-table-panel">

              <div className="leaderboard-table-heading">

                <h2>Global Top 100</h2>

                <button
                  className="icon-button"
                  aria-label="Refresh leaderboard"
                  disabled={loading}
                  onClick={() => setRefresh(value => value + 1)}
                >
                  <RefreshCw size={18} />
                </button>

              </div>

              <div className="leaderboard-table-scroll">

                <table className="leaderboard-table">

                  <thead>
                    <tr>
                      <th>RANK</th>
                      <th>PLAYER</th>
                      <th>LEVEL</th>
                      <th>SCORE</th>
                      <th>ACCURACY</th>
                    </tr>
                  </thead>

                  <tbody>

                    {entries.map(entry => (

                      <tr key={entry.rank}>

                        <td>
                          <span className={`rank-number rank-${entry.rank}`}>
                            {String(entry.rank).padStart(2, '0')}
                          </span>
                        </td>

                        <td>{entry.playerName}</td>
                        <td>{entry.highestLevel}</td>
                        <td>{entry.score.toLocaleString()}</td>
                        <td>{entry.accuracy}%</td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </div>

          </>

        )}

        <div className="leaderboard-footer">

          <p>
            Rankings are updated after every level victory.
            No registration required.
          </p>

          <Link className="button button-primary" to="/campaign">
            Challenge the AI <ArrowRight size={18} />
          </Link>

        </div>

      </motion.main>
    </>
  )
}
