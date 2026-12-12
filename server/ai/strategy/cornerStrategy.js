export function getAvailableCorners(board) {
    return [0, 2, 6, 8].filter(
        index => board[index] === null
    );
}
