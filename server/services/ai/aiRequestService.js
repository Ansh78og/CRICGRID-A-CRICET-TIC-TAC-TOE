const ACTIONS = new Set([
    "start",
    "resume",
    "state",
    "move",
    "skip",
    "expire",
    "next",
    "abandon",
    "personal_best"
]);

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function badRequest(message) {
    return Object.assign(
        new Error(message),
        { statusCode: 400 }
    );
}

export function validateAIRequest(body) {

    if (!body || typeof body !== "object") {
        throw badRequest("Invalid request");
    }

    if (!ACTIONS.has(body.action)) {
        throw badRequest("Invalid action");
    }

    const request = {
        action: body.action
    };

    if (body.action === "start") {
        request.playerName =
            String(body.playerName || "Player")
                .trim()
                .slice(0, 40) || "Player";
    }

    if ([
        "state", "move", "skip", "expire",
        "next", "abandon"
    ].includes(body.action)) {

        if (
            typeof body.campaignId !== "string" ||
            !UUID_PATTERN.test(body.campaignId)
        ) {
            throw badRequest("Invalid campaign ID");
        }

        request.campaignId = body.campaignId;
    }

    if ([
        "move", "skip", "expire", "next", "abandon"
    ].includes(body.action)) {

        if (
            !Number.isSafeInteger(body.version) ||
            body.version < 0
        ) {
            throw badRequest("Invalid campaign version");
        }

        request.version = body.version;
    }

    if (body.action === "move") {

        if (
            !Number.isInteger(body.cellIndex) ||
            body.cellIndex < 0 ||
            body.cellIndex > 8
        ) {
            throw badRequest("Invalid cell");
        }

        if (
            typeof body.playerId !== "string" ||
            !UUID_PATTERN.test(body.playerId)
        ) {
            throw badRequest("Invalid player ID");
        }

        request.cellIndex = body.cellIndex;
        request.playerId = body.playerId;
    }

    return request;
}
