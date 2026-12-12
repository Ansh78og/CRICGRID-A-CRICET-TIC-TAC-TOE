export function calculateMatchResult(state) {
    if (
        state.status === "finished" &&
        state.winner === "red"
    ) {
        return "win";
    }

    if (
        state.status === "finished" &&
        state.winner === "black"
    ) {
        return "loss";
    }

    if (state.status === "draw") {
        return "draw";
    }

    return "active";
}
