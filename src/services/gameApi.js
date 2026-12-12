// Stable frontend-facing service entry points. Implementations mirror the
// browser-safe Supabase contracts supplied with the backend project.
export { GAME_MODES, generateGrid, getGameModes, isValidMode } from './gridService.js'
export { searchPlayers, getPlayerById } from './playerService.js'
export { validateAnswer } from './validationService.js'
export { CricketGame } from './gameService.js'
export {
  ensureAuthentication,
  createRoom,
  joinRoom,
  getRoom,
  getRoomPlayers,
  startMatch,
  submitOnlineMove,
  subscribeToRoom,
  unsubscribeFromRoom,
} from './matchService.js'
export {
  requestRematch,
  cancelRematch,
  resignMatch,
  leaveRoom,
  cancelRoom,
  getMyRooms,
  reconnectToRoom,
} from './roomService.js'
export {
  getServerTime,
  getServerTimeOffset,
  getRemainingSeconds,
  expireTurn,
  formatTimer,
} from './timerService.js'
export {
  DEFAULT_PLAYER_IMAGE,
  getPlayerImage,
  getTeamImage,
  getCountryImage,
  handleImageError,
} from './imageService.js'
