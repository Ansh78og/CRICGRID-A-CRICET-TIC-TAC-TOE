import {
    calculateAnswerScore,
    calculateAccuracy
} from "./scoreService.js";

export function createProgress() {
    return {
        currentLevel: 1,
        highestLevel: 1,
        matchesPlayed: 0,
        matchesWon: 0,
        matchesLost: 0,
        draws: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        skippedTurns: 0,
        winStreak: 0,
        bestStreak: 0,
        score: 0,
        accuracy: 0,
        status: "active",
        startedAt: new Date().toISOString()
    };
}

export function recordAnswer(progress, correct) {
    const next = {
        ...progress
    };

    if (correct) {
        next.correctAnswers++;
    } else {
        next.wrongAnswers++;
    }

    next.score += calculateAnswerScore(correct);

    next.accuracy = calculateAccuracy(
        next.correctAnswers,
        next.correctAnswers + next.wrongAnswers
    );

    return next;
}

export function recordSkip(progress) {
    return {
        ...progress,
        skippedTurns: progress.skippedTurns + 1
    };
}
