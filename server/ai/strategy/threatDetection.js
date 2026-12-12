import {
    WINNING_COMBINATIONS
} from "../../utils/gameRules.js";

export function detectThreats(board, owner) {
    const threats = new Set();

    for (const combination of WINNING_COMBINATIONS) {
        const owned = combination.filter(
            index => board[index]?.owner === owner
        );

        const empty = combination.filter(
            index => board[index] === null
        );

        if (owned.length === 2 && empty.length === 1) {
            threats.add(empty[0]);
        }
    }

    return [...threats];
}
