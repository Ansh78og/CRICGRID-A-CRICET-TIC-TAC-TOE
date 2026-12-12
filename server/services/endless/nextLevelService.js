export function getNextAction(progress, result) {

    if (progress.status === "game_over") {
        return "game_over";
    }

    if (result === "win") {
        return "next_level";
    }

    if (result === "draw") {
        return "replay_level";
    }

    return "continue";
}
