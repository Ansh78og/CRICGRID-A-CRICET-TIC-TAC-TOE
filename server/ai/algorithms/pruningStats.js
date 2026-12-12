export function compareSearchStats(minimax, alphaBeta) {
    const reduction = minimax.nodes > 0
        ? (1 - alphaBeta.nodes / minimax.nodes) * 100
        : 0;

    return {
        minimaxNodes: minimax.nodes,
        alphaBetaNodes: alphaBeta.nodes,
        prunedBranches: alphaBeta.pruned || 0,
        reductionPercent: Number(reduction.toFixed(2))
    };
}
