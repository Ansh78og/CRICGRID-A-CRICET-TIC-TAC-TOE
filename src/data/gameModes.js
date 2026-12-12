export const GAME_MODE_LABELS = {
  ipl: 'IPL',
  bbl: 'BBL',
  international_all_time: 'International · All time',
  international_retired: 'International · Retired players',
  international_mixed: 'International · Mixed',
}

export const GAME_MODE_DESCRIPTIONS = {
  ipl: 'Countries × IPL franchises',
  bbl: 'Countries × BBL franchises',
  international_all_time: 'Countries × international formats',
  international_retired: 'Retired players across formats',
  international_mixed: 'International and franchise criteria',
}

export function getModeLabel(modeId, modes = []) {
  const fromBackend = modes.find((mode) => mode.id === modeId)?.name
  return fromBackend || GAME_MODE_LABELS[modeId] || modeId
}

export function getModeDescription(modeId) {
  return GAME_MODE_DESCRIPTIONS[modeId] || 'Cricket criteria grid'
}
