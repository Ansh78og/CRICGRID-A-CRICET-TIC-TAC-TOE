import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Search, X } from 'lucide-react'
import { searchPlayers } from '../services/playerService.js'
import PlayerAvatar from './PlayerAvatar.jsx'

export default function PlayerSearchModal({ open, selection, usedPlayerIds = [], onClose, onConfirm, busy = false }) {
  const [query, setQuery] = useState('')
  const [players, setPlayers] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return undefined
    if (query.trim().length < 2) {
      setPlayers([])
      setLoading(false)
      setError('')
      return undefined
    }
    let active = true
    setLoading(true)
    setError('')
    const timeout = window.setTimeout(() => {
      searchPlayers(query).then((results) => {
        if (active) setPlayers(Array.isArray(results) ? results : [])
      }).catch((err) => {
        if (active) setError(err.message || 'Player search failed. Try again.')
      }).finally(() => active && setLoading(false))
    }, 300)
    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [open, query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setSelected(null)
  }, [open, selection?.index])

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const rowLabel = selection?.rowCriterion?.label || selection?.rowCriterion?.criterion_value || 'row criterion'
  const columnLabel = selection?.columnCriterion?.label || selection?.columnCriterion?.criterion_value || 'column criterion'

  return (
    <AnimatePresence>
      {open && selection && (
        <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
          <motion.section className="search-modal" role="dialog" aria-modal="true" aria-labelledby="search-title" initial={{ opacity: 0, y: 18, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }} transition={{ duration: .18 }}>
            <div className="modal-heading">
              <div><span className="eyebrow">SQUARE {String(selection.index + 1).padStart(2, '0')}</span><h2 id="search-title">Name your player</h2></div>
              <button className="icon-button" onClick={onClose} aria-label="Close player search"><X size={19} /></button>
            </div>
            <p className="criteria-line">Choose a cricketer matching <b>{rowLabel}</b> and <b>{columnLabel}</b>.</p>
            <label className="search-box"><Search size={18} /><input autoFocus value={query} onChange={(event) => { setQuery(event.target.value); setSelected(null) }} placeholder="Type at least 2 letters..." /></label>
            <div className="player-results" role="listbox" aria-label="Cricketer search results">
              {query.trim().length < 2 ? <div className="empty-search">Enter at least two letters to search the cricket catalog.</div> : loading ? <div className="empty-search">Searching players…</div> : error ? <div className="empty-search search-error">{error}</div> : players.length ? players.slice(0, 10).map((player) => {
                const used = usedPlayerIds.includes(player.id)
                return <button key={player.id} className={`player-result ${selected?.id === player.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}`} onClick={() => !used && setSelected(player)} disabled={used} role="option" aria-selected={selected?.id === player.id}>
                  <span className="result-avatar"><PlayerAvatar player={player} /></span>
                  <span className="result-name"><b>{player.name}</b><small>{player.role || 'Cricketer'}{player.international_status ? ` · ${player.international_status}` : ''}</small></span>
                  <span className={`fit-pill ${used ? 'fit-used' : 'fit-no'}`}>{used ? 'Used' : 'SELECT'}</span>
                </button>
              }) : <div className="empty-search">No players found. Try another name or spelling.</div>}
            </div>
            <div className="modal-footer"><p>{selected ? `Selected: ${selected.name}` : 'Search, then select a player'}</p><button className="button button-primary" disabled={!selected || busy} onClick={() => selected && onConfirm(selected)}>{busy ? 'Checking…' : <><Check size={17} /> Confirm answer</>}</button></div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
