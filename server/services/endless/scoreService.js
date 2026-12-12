export const SCORE_CONFIG = Object.freeze({
    correctAnswer: 100,
    wrongAnswer: 0,
    levelWin: 500,
    bossWin: 1000,
    draw: 0
});

export function calculateAnswerScore(correct) {
    return correct
        ? SCORE_CONFIG.correctAnswer
        : SCORE_CONFIG.wrongAnswer;
}

export function calculateLevelBonus(level) {
    return level % 10 === 0
        ? SCORE_CONFIG.bossWin
        : SCORE_CONFIG.levelWin;
}

export function calculateAccuracy(correct, attempted) {
    if (attempted === 0) return 0;

    return Number(
        ((correct / attempted) * 100).toFixed(2)
    );
}
