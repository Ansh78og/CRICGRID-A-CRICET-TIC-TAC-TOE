import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Brain, Clock3, Trophy } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'
import GameBoard from '../components/GameBoard.jsx'
import AnswerFeedback from '../components/AnswerFeedback.jsx'
import { createFeedback, getCriteriaText, wait } from '../utils/answerFeedback.js'
import { getPlayerById } from '../services/playerService.js'
import PlayerSearchModal from '../components/PlayerSearchModal.jsx'
import { campaignRequest } from '../services/aiApi.js'
import { getModeLabel } from '../data/gameModes.js'
import '../ai.css'

export default function AIGamePage() {
  const navigate = useNavigate()
  const location = useLocation()

  const campaignId = location.state?.campaignId

  const [campaign, setCampaign] = useState(null)
  const [selection, setSelection] = useState(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [thinking, setThinking] = useState(false)
  const [now, setNow] = useState(Date.now())

  const lock = useRef(false)
  const expiry = useRef(null)

  const state = campaign?.state
  const match = state?.match
  const progress = state?.progress

  useEffect(() => {
    let mounted = true

    async function load() {
      try {
        const data = campaignId
          ? await campaignRequest('state', { campaignId })
          : await campaignRequest('resume')

        if (!mounted) return

        if (!data) {
          navigate('/campaign', { replace: true })
          return
        }

        setCampaign(data)
      } catch (err) {
        if (mounted) setError(err.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()

    return () => { mounted = false }
  }, [campaignId, navigate])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now())
    }, 250)

    return () => window.clearInterval(interval)
  }, [])

  const seconds = match?.turnDeadline == null
    ? null
    : Math.max(0, Math.ceil((match.turnDeadline - now) / 1000))

  const canMove =
    match?.status === 'active' &&
    match?.currentPlayer === 'red' &&
    progress?.status === 'active' &&
    !busy &&
    seconds !== 0

  async function act(action, extra = {}, submittedPlayer = null) {
    if (!campaign || lock.current) return

    lock.current = true
    setBusy(true)
    setError('')
    setNotice('')
    setSelection(null)
    setFeedback(null)

    const previousMatch = campaign.state.match
    const previousHistoryLength = previousMatch.history?.length || 0

    try {
      const data = await campaignRequest(action, {
        campaignId: campaign.campaignId,
        version: campaign.version,
        ...extra
      })

      const nextMatch = data.state.match

      const newHistory = (nextMatch.history || [])
        .slice(previousHistoryLength)

      const humanMove = newHistory.find(
        entry => entry.owner === 'red'
      )

      const aiMove = newHistory.find(
        entry => entry.owner === 'black'
      )

      // First display the human answer.
      if (humanMove) {
        const type = humanMove.correct === true
          ? 'correct'
          : humanMove.correct === false
            ? 'wrong'
            : action === 'expire' || action === 'move'
              ? 'timeout'
              : 'pass'

        const message =
          type === 'correct' ? 'You claimed the square!' :
          type === 'wrong' ? 'Incorrect answer. Turn lost.' :
          type === 'timeout' ? 'Your turn expired.' :
          'You passed your turn.'

        setFeedback(createFeedback({
          type,
          actor: 'YOU',
          player: typeof humanMove.correct === 'boolean'
            ? submittedPlayer
            : null,
          message,
          criteria: getCriteriaText(
            previousMatch.grid,
            humanMove.cellIndex
          )
        }))

        await wait(1000)
      }

      // Reveal the AI turn separately.
      if (aiMove) {
        setThinking(true)

        setFeedback(createFeedback({
          type: 'thinking',
          actor: 'CRICGRID AI',
          message: 'Searching for a cricketer...'
        }))

        await wait(2000)

        setThinking(false)

        let aiPlayer = null

        if (aiMove.correct === true) {
          aiPlayer = nextMatch.board[aiMove.cellIndex]
        } else if (aiMove.playerId) {
          try {
            aiPlayer = await getPlayerById(aiMove.playerId)
          } catch {
            // Do not invent a player name if lookup fails.
          }
        }

        const reason = data.aiFeedback?.reason

        const type = aiMove.correct === true
          ? 'correct'
          : aiMove.correct === false || reason === 'mistake'
            ? 'wrong'
            : 'pass'

        setFeedback(createFeedback({
          type,
          actor: 'CRICGRID AI',
          player: aiPlayer,
          title:
            reason === 'mistake'
              ? 'AI FAILED TO ANSWER'
              : null,
          message:
            type === 'correct'
              ? 'AI claimed a square!'
              : reason === 'no_available_answer'
                ? 'No unused answer available. AI passes.'
                : 'AI loses its turn.',
          criteria: getCriteriaText(
            nextMatch.grid,
            aiMove.cellIndex
          )
        }))

        setCampaign(data)

        await wait(1000)

      } else {
        setCampaign(data)
      }

      if (action === 'abandon') {
        navigate('/campaign')
      }

    } catch (err) {
      setError(err.message)

      try {
        const latest = await campaignRequest('state', {
          campaignId: campaign.campaignId
        })

        setCampaign(latest)
      } catch {
        // Preserve the previous board if recovery fails.
      }
    } finally {
      setFeedback(null)
      setThinking(false)
      lock.current = false
      setBusy(false)
    }
  }

  useEffect(() => {
    if (
      seconds !== 0 ||
      busy ||
      match?.status !== 'active' ||
      match?.currentPlayer !== 'red'
    ) return

    const key = `${campaign?.campaignId}:${campaign?.version}`

    if (expiry.current === key) return

    expiry.current = key

    act('expire')
  }, [seconds, busy, campaign?.version, match?.status])

  useEffect(() => {
    if (!state?.resultProcessed || busy) return

    navigate('/campaign/results', {
      replace: true,
      state: { campaignId: campaign.campaignId }
    })
  }, [state?.resultProcessed, busy, navigate])

  return (
    <>
      <SiteHeader />

      <main className="container inner-page game-page">
        <Link className="back-link" to="/campaign">
          <ArrowLeft size={16} /> Campaign
        </Link>

        <div className="game-title-row">
          <div>
            <span className="eyebrow">
              ENDLESS CHALLENGE
            </span>

            <h1>
              Level {match?.level || 1}
              <span className="title-period">.</span>
            </h1>
          </div>

          <div className="ai-difficulty-badge">
            {match?.difficulty?.tier || 'Loading'}
          </div>
        </div>

        {error && (
          <div className="backend-inline-error">{error}</div>
        )}

        {loading ? (
          <section className="game-board-panel loading-panel">
            Generating campaign grid...
          </section>
        ) : match ? (
          <>
            <div className="ai-stat-grid">
              <div className="ai-stat">
                <span>SCORE</span>
                <strong>{progress.score}</strong>
              </div>

              <div className="ai-stat">
                <span>WINS</span>
                <strong>{progress.matchesWon}</strong>
              </div>

              <div className="ai-stat">
                <span>PERSONAL BEST</span>
                <strong>{Math.max(
                  state.personalBest.highestLevel,
                  progress.highestLevel
                )}</strong>
              </div>
            </div>

            <div className="game-layout">
              <section className="game-board-panel">

                <div className="match-scorebar">
                  <div className="score-player is-active score-active-0">
                    <span className="score-player-number number-0">01</span>

                    <span className="score-player-text">
                      <b>{match.players.red}</b>
                      <small>YOU</small>
                    </span>

                    <strong className="score-value">
                      {match.board.filter(c => c?.owner === 'red').length}
                    </strong>
                  </div>

                  <div className="score-middle">
                    <div className="game-timer">
                      <Clock3 size={14} />
                      {busy ? '--' : seconds === null ? '--' : `${seconds}s`}
                    </div>
                    <span>CAMPAIGN</span>
                  </div>

                  <div className="score-player">
                    <span className="score-player-number number-1">AI</span>

                    <span className="score-player-text">
                      <b>CRICGRID AI</b>
                      <small>OPPONENT</small>
                    </span>

                    <strong className="score-value">
                      {match.board.filter(c => c?.owner === 'black').length}
                    </strong>
                  </div>
                </div>

                <div className={`turn-banner turn-${busy ? 1 : 0}`}>
                  <span>
                    <i className="turn-pulse" />
                    {thinking ? 'CRICGRID AI IS THINKING...' : busy ? 'PROCESSING MOVE...' : 'YOUR TURN'}
                  </span>
                  <span>{getModeLabel(match.mode)}</span>
                </div>

                <GameBoard
                  grid={match.grid}
                  board={match.board}
                  currentPlayer="red"
                  winningCells={match.winningCells}
                  canMove={canMove}
                  onSelectSquare={(index, rowCriterion, columnCriterion) => {
                    setSelection({ index, rowCriterion, columnCriterion })
                  }}
                />

                {notice && (
                  <div className="ai-notice" role="status">{notice}</div>
                )}

                {busy && (
                  <div className="ai-thinking">
                    <Brain size={20} />
                    <span>Checking your move and preparing the AI response</span>
                    <i /><i /><i />
                  </div>
                )}

              </section>

              <aside className="game-side-panel">
                <div className="side-card">
                  <span className="eyebrow">CURRENT CHALLENGE</span>
                  <h2>{getModeLabel(match.mode)}</h2>

                  <p>
                    Defeat the AI to advance.
                    A draw replays your current level.
                  </p>

                  {match.difficulty?.bossLevel && (
                    <div className="ai-boss">
                      <Trophy size={18} /> BOSS LEVEL
                    </div>
                  )}
                </div>

                <div className="side-card">
                  <span className="eyebrow">YOUR PERFORMANCE</span>

                  <div className="ai-record">
                    <span>Accuracy</span>
                    <b>{progress.accuracy}%</b>
                  </div>

                  <div className="ai-record">
                    <span>Win streak</span>
                    <b>{progress.winStreak}</b>
                  </div>
                </div>

                <button
                  className="button button-outline"
                  disabled={!canMove}
                  onClick={() => act('skip')}
                >
                  Skip turn
                </button>

                <Link className="button button-outline" to="/campaign">
                  Save and exit
                </Link>

                <button
                  className="quit-link quit-button"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm('Abandon this campaign?')) {
                      act('abandon')
                    }
                  }}
                >
                  Abandon campaign
                </button>
              </aside>
            </div>

            <AnswerFeedback feedback={feedback} />

            <PlayerSearchModal
              open={Boolean(selection) && canMove}
              selection={selection}
              usedPlayerIds={match.usedPlayers || []}
              busy={busy}
              onClose={() => setSelection(null)}
              onConfirm={player => {
                if (!selection || !canMove) return

                act('move', {
                  cellIndex: selection.index,
                  playerId: player.id
                }, player)
              }}
            />
          </>
        ) : (
          <Link className="button button-outline" to="/campaign">
            Return to campaign setup
          </Link>
        )}
      </main>
    </>
  )
}
