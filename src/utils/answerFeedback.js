export function getCriteriaText(grid, index) {
  if (!Number.isInteger(index) || !grid) return ''

  const row = grid.rows?.[Math.floor(index / 3)]
  const column = grid.columns?.[index % 3]

  if (!row || !column) return ''

  return `${row.label || row.criterion_value} × ${
    column.label || column.criterion_value
  }`
}

export function createFeedback({
  type,
  actor,
  player = null,
  message = '',
  title = null,
  criteria = ''
}) {
  return {
    id: `${Date.now()}-${Math.random()}`,
    type,
    actor,
    player,
    message,
    title,
    criteria
  }
}

export function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}