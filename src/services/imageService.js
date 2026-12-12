export const DEFAULT_PLAYER_IMAGE =
    "/assets/default-player.svg";

export function getPlayerImage(player) {

    const url = player?.image_url;

    if (!url) {
        return DEFAULT_PLAYER_IMAGE;
    }

    try {

        const parsed = new URL(url);

        if (parsed.protocol === "https:") {
            return parsed.href;
        }

    } catch {
        // Invalid URL
    }

    return DEFAULT_PLAYER_IMAGE;
}

export function getTeamImage(team) {

    return team?.logo_url
        || team?.image_url
        || null;
}

export function getCountryImage(country) {

    return country?.flag_url
        || country?.image_url
        || null;
}

export function handleImageError(event) {

    const image = event.currentTarget;

    if (
        image.getAttribute("src")
        !== DEFAULT_PLAYER_IMAGE
    ) {
        image.src = DEFAULT_PLAYER_IMAGE;
    }
}