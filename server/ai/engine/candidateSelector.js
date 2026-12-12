export function buildCandidateRequest(game, cellIndex) {
    if (!Number.isInteger(cellIndex) || cellIndex < 0 || cellIndex > 8) {
        throw new Error("Invalid AI cell index");
    }

    const row = game.grid.rows[Math.floor(cellIndex / 3)];
    const column = game.grid.columns[cellIndex % 3];

    if (["ipl", "bbl"].includes(game.mode)) {
        return {
            rpc: "get_matching_players",
            params: {
                p_row_type: row.criterion_type,
                p_row_value: row.criterion_value,
                p_col_type: column.criterion_type,
                p_col_value: column.criterion_value,
                p_mode: game.mode
            }
        };
    }

    if ([
        "international_all_time",
        "international_mixed"
    ].includes(game.mode)) {
        return {
            rpc: "match_international_players",
            params: {
                p_country: row.criterion_value,
                p_column_type: column.criterion_type,
                p_column_value: column.criterion_value,
                p_mode: game.mode
            }
        };
    }

    throw new Error("Unsupported AI game mode");
}
