export function isGameOver(progress) {
    return progress.status === "game_over";
}

export function finishCampaign(progress) {
    return {
        ...progress,
        status: "game_over",
        finishedAt: new Date().toISOString()
    };
}
