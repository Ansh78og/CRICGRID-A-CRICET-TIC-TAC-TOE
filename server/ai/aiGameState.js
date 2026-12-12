export function createAIGameState(game) {

    const state = game.getState();

    return {
        mode: state.mode,

        grid: state.grid,

        board: state.board,

        currentPlayer: state.currentPlayer,

        usedPlayers: new Set(
            state.usedPlayers || []
        ),

        status: state.status,

        winner: state.winner,

        winningCells:
            state.winningCells || [],

        history:
            state.history || []
    };
}


export function getEmptyCells(board) {

    return board
        .map((cell, index) =>
            cell === null ? index : null
        )
        .filter(index => index !== null);
}


export function getOccupiedCells(board) {

    return board
        .map((cell, index) =>
            cell !== null ? index : null
        )
        .filter(index => index !== null);
}