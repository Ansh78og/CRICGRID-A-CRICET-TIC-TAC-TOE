export function createPersonalBest() {
    return {
        highestLevel: 0,
        highestScore: 0,
        bestStreak: 0
    };
}

export function updatePersonalBest(best, progress) {
    return {
        highestLevel: Math.max(
            best.highestLevel,
            progress.highestLevel
        ),

        highestScore: Math.max(
            best.highestScore,
            progress.score
        ),

        bestStreak: Math.max(
            best.bestStreak,
            progress.bestStreak
        )
    };
}
