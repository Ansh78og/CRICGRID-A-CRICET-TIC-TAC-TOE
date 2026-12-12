// ============================================
// CRICGRID 2.0
// PHASE 32 — LEVEL STATE
// ============================================

export function createLevelState(level = 1) {
    if (!Number.isInteger(level) || level < 1) {
        throw new Error("Level must be a positive integer");
    }

    return {
        level,
        status: "active",
        completed: false,
        mode: null,
        grid: null,
        startedAt: null,
        completedAt: null
    };
}

export function completeLevel(state, result = {}) {
    return {
        ...state,
        status: "completed",
        completed: true,
        completedAt: new Date().toISOString(),
        result
    };
}

export function failLevel(state, result = {}) {
    return {
        ...state,
        status: "failed",
        completed: false,
        completedAt: new Date().toISOString(),
        result
    };
}