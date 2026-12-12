export function filterUnusedPlayers(candidates, usedPlayers) {
    const used = new Set(usedPlayers || []);

    return candidates.filter(candidate =>
        candidate.player_id &&
        !used.has(candidate.player_id)
    );
}
