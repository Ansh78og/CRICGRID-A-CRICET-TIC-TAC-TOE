export function getSearchDepth(level) {

    if (!Number.isSafeInteger(level) || level < 1) {
        throw new Error("Invalid AI level");
    }

    if (level <= 30) return 0;
    if (level <= 40) return 2;
    if (level <= 50) return 4;
    if (level <= 75) return 6;

    return 9;
}
