export function updateStreak(progress, won) {
    const streak = won
        ? progress.winStreak + 1
        : 0;

    return {
        ...progress,
        winStreak: streak,
        bestStreak: Math.max(
            progress.bestStreak,
            streak
        )
    };
}
