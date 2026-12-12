export const WINNING_COMBINATIONS = [
    // Horizontal
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],

    // Vertical
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],

    // Diagonal
    [0, 4, 8],
    [2, 4, 6]
];

export function checkWinner(board) {

    for (const combination of WINNING_COMBINATIONS) {

        const [a, b, c] = combination;

        if (
            board[a] &&
            board[b] &&
            board[c] &&
            board[a].owner === board[b].owner &&
            board[a].owner === board[c].owner
        ) {
            return {
                winner: board[a].owner,
                winningCells: combination
            };
        }
    }

    return null;
}

export function checkDraw(board) {

    return board.every(cell => cell !== null)
        && checkWinner(board) === null;
}

export function getNextPlayer(currentPlayer) {

    return currentPlayer === "red"
        ? "black"
        : "red";
}