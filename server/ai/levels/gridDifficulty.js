// ============================================
// CRICGRID 2.0
// PHASE 33 — GRID DIFFICULTY
// ============================================

export function calculateGridDifficulty(
    grid
) {

    if (
        !grid ||
        !grid.rows ||
        !grid.columns
    ) {
        throw new Error(
            "Invalid grid"
        );
    }

    const rowCount =
        grid.rows.length;

    const columnCount =
        grid.columns.length;

    return {
        rowCount,
        columnCount,

        cells:
            rowCount *
            columnCount,

        baseDifficulty:
            "dynamic"
    };
}