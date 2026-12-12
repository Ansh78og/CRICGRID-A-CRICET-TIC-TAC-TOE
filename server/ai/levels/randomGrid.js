// ============================================
// CRICGRID 2.0
// PHASE 33 — RANDOM GRID
// ============================================

import { isSupportedAIMode } from "./randomMode.js";

export function validateGeneratedGrid(grid) {
    if (!grid) {
        return false;
    }

    if (!Array.isArray(grid.rows)) {
        return false;
    }

    if (!Array.isArray(grid.columns)) {
        return false;
    }

    if (grid.rows.length !== 3) {
        return false;
    }

    if (grid.columns.length !== 3) {
        return false;
    }

    return true;
}


export function validateGridMode(
    grid,
    expectedMode
) {
    if (!validateGeneratedGrid(grid)) {
        return false;
    }

    if (!isSupportedAIMode(expectedMode)) {
        return false;
    }

    if (
        grid.mode &&
        grid.mode !== expectedMode
    ) {
        return false;
    }

    return true;
}


export function getGridCells(grid) {
    if (!validateGeneratedGrid(grid)) {
        throw new Error(
            "Invalid CRICGRID grid"
        );
    }

    return grid.rows.flatMap(
        (row, rowIndex) =>
            grid.columns.map(
                (column, columnIndex) => ({
                    index:
                        rowIndex * 3 +
                        columnIndex,

                    row,
                    column
                })
            )
    );
}


export function getGridSignature(grid) {
    if (!validateGeneratedGrid(grid)) {
        throw new Error(
            "Cannot create signature from invalid grid"
        );
    }

    return JSON.stringify({
        rows: grid.rows.map(
            row => row.criterion_value
        ),

        columns: grid.columns.map(
            column => column.criterion_value
        )
    });
}