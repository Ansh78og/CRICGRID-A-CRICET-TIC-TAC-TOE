import supabase from "../config/supabase.js";


// Get server clock

export async function getServerTime() {

    const { data, error } = await supabase
        .rpc("get_server_time");

    if (error) {
        throw new Error(error.message);
    }

    return new Date(data).getTime();
}


// Calculate difference between client and server clock

export async function getServerTimeOffset() {

    const before = Date.now();

    const serverTime = await getServerTime();

    const after = Date.now();

    const midpoint = (before + after) / 2;

    return serverTime - midpoint;
}


// Calculate remaining seconds

export function getRemainingSeconds(
    room,
    serverOffset = 0
) {

    if (!room || room.status !== "active") {
        return null;
    }

    if (room.turn_seconds === 0) {
        return Infinity;
    }

    if (!room.turn_started_at) {
        return room.turn_seconds;
    }

    const startedAt = new Date(
        room.turn_started_at
    ).getTime();

    const deadline =
        startedAt + room.turn_seconds * 1000;

    const serverNow =
        Date.now() + serverOffset;

    return Math.max(
        0,
        Math.ceil(
            (deadline - serverNow) / 1000
        )
    );
}


// Request turn expiration

export async function expireTurn(
    roomId,
    turnStartedAt
) {

    const { data, error } = await supabase
        .rpc("expire_turn", {

            p_room_id: roomId,

            p_expected_turn_started_at:
                turnStartedAt

        });

    if (error) {
        throw new Error(error.message);
    }

    return data;
}


// Format timer for frontend

export function formatTimer(seconds) {

    if (seconds === Infinity) {
        return "Unlimited";
    }

    if (seconds === null) {
        return "--:--";
    }

    const minutes = Math.floor(seconds / 60);

    const remaining = seconds % 60;

    return (
        String(minutes).padStart(2, "0")
        + ":"
        + String(remaining).padStart(2, "0")
    );
}
