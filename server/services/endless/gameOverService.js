export function getGameOverSummary(progress, personalBest) {
    return {
        levelReached: progress.highestLevel,
        matchesPlayed: progress.matchesPlayed,
        matchesWon: progress.matchesWon,
        matchesLost: progress.matchesLost,
        draws: progress.draws,
        correctAnswers: progress.correctAnswers,
        wrongAnswers: progress.wrongAnswers,
        skippedTurns: progress.skippedTurns,
        accuracy: progress.accuracy,
        score: progress.score,
        bestStreak: progress.bestStreak,
        personalBest
    };
}
