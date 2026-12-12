export function selectRandomPlayer(candidates, random = Math.random) {
    if (!Array.isArray(candidates) || candidates.length === 0) {
        return null;
    }

    return candidates[
        Math.floor(random() * candidates.length)
    ];
}
