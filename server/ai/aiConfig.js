export const AI_PLAYER = {
    id: "ai",
    name: "CRICGRID AI",
    color: "black"
};

export const AI_CONFIG = {
    difficulty: "dynamic",
    thinkingDelayMs: 700,

    supportedModes: [
        "ipl",
        "bbl",
        "international_all_time",
        "international_mixed"
    ],

    aiColor: "black",
    humanColor: "red",

    strategy: {
        winningMove: true,
        blockingMove: true,
        centerPriority: true,
        cornerPriority: true,
        randomFallback: true
    }
};
