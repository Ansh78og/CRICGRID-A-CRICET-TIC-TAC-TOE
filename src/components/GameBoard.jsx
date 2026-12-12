import { Plus } from 'lucide-react'
import PlayerAvatar from './PlayerAvatar.jsx'

export default function GameBoard({ grid, board = [], currentPlayer, onSelectSquare, winningCells = [], canMove = true }) {
  if (!grid?.rows?.length || !grid?.columns?.length) {
    return <div className="board-loading">Preparing the cricket grid…</div>
  }

  return (
    <div className="board-wrap">
      <div className="board-grid" role="grid" aria-label="Cricket Tic-Tac-Toe game board">
        <div className="board-corner" aria-hidden="true">GRID</div>
        {grid.columns.map((criterion, columnIndex) => (
          <div className="column-label" key={`${criterion.criterion_type}-${criterion.criterion_value}-${columnIndex}`} role="columnheader">
            <CriterionLabel criterion={criterion} compact />
          </div>
        ))}
        {grid.rows.map((criterion, rowIndex) => (
          <FragmentRow
            key={`${criterion.criterion_type}-${criterion.criterion_value}-${rowIndex}`}
            criterion={criterion}
            columns={grid.columns}
            rowIndex={rowIndex}
            board={board}
            currentPlayer={currentPlayer}
            winningCells={winningCells}
            canMove={canMove}
            onSelectSquare={onSelectSquare}
          />
        ))}
      </div>
      <p className="board-hint"><span className="hint-dot" /> Select an empty square to make your move</p>
      <div className="board-key"><span><i className="key-dot key-red" /> RED</span><span><i className="key-dot key-silver" /> BLACK</span></div>
    </div>
  )
}

function CriterionLabel({ criterion, compact = false }) {
  const imageUrl = safeImageUrl(criterion?.image_url)
  const code = criterion?.criterion_value
  const visibleLabel = code && code.length <= 10 ? code : criterion?.label
  return (
    <span className={`criterion-label ${compact ? 'criterion-compact' : ''}`} title={criterion?.label || criterion?.criterion_value}>
      {imageUrl && <img src={imageUrl} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true }} />}
      <span>{visibleLabel || '—'}</span>
    </span>
  )
}

function safeImageUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl)
    return parsed.protocol === 'https:' ? parsed.href : null
  } catch {
    return null
  }
}

function FragmentRow({ criterion, columns, rowIndex, board, currentPlayer, winningCells, canMove, onSelectSquare }) {
  return (
    <>
      <div className="row-label" role="rowheader" title={criterion?.label || criterion?.criterion_value}>
        <CriterionLabel criterion={criterion} />
      </div>
      {[0, 1, 2].map((colIndex) => {
        const index = rowIndex * 3 + colIndex
        const columnCriterion = columns[colIndex]
        const cell = board[index]
        return (
          <Square
            key={`${criterion?.criterion_value}-${index}`}
            index={index}
            rowCriterion={criterion}
            cell={cell}
            winning={winningCells.includes(index)}
            canMove={canMove}
            currentPlayer={currentPlayer}
            onSelectSquare={onSelectSquare}
            columnCriterion={columnCriterion}
          />
        )
      })}
    </>
  )
}

function Square({ index, rowCriterion, columnCriterion, cell, winning, canMove, currentPlayer, onSelectSquare }) {
  return (
    <button
      className={`board-cell ${cell ? `claimed claimed-${cell.owner}` : 'is-empty'} ${winning ? 'is-winning' : ''}`}
      onClick={() => !cell && canMove && onSelectSquare(index, rowCriterion, columnCriterion)}
      disabled={Boolean(cell) || !canMove}
      aria-label={cell ? `${cell.name || 'Claimed square'}, owned by ${cell.owner}` : `Empty square ${index + 1}${canMove ? ', select to play' : ', wait for your turn'}`}
      role="gridcell"
    >
      {cell ? (
              <>
                <span className="cell-player-art"><PlayerAvatar player={cell} /></span>
                <span className="cell-player-name">{cell.name || 'Cricketer'}</span>
              </>
            ) : (
              <span className="empty-cell-content"><Plus size={20} /><small>{canMove ? `Move ${currentPlayer || ''}` : 'Wait your turn'}</small></span>
            )}
    </button>
  )
}
