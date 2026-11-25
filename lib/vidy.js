const VIDY_BASE_URL = "https://vidy.st";

export function buildVidyUrl({
    type = "movie",
    id,
    season = 1,
    episode = 1,
    color = "7fb3d5",
    progress = 0,
    autoplay = false,
    nextEpisode = false,
    episodeSelector = false,
    autoplayNextEpisode = false,
}) {
    if (!id) return "";

    const safeSeason =
        season !== null &&
        season !== undefined &&
        season !== "" &&
        Number.isFinite(Number(season)) &&
        Number(season) >= 0
            ? Math.floor(Number(season))
            : 1;
    const safeEpisode = Number(episode) > 0 ? Math.floor(Number(episode)) : 1;

    let path = `/movie/${encodeURIComponent(id)}`;
    if (type === "tv") {
        path = `/tv/${encodeURIComponent(id)}/${safeSeason}/${safeEpisode}`;
    } else if (type === "anime") {
        path = `/anime/${encodeURIComponent(id)}/${safeEpisode}`;
    }

    const params = new URLSearchParams();

    // Vidy expects a 6-digit hex color without '#'
    const cleanColor = typeof color === "string" ? color.replace(/^#/, "").trim() : "";
    if (/^[0-9a-fA-F]{6}$/.test(cleanColor)) {
        params.set("color", cleanColor);
    }

    const numericProgress = Number(progress);
    if (Number.isFinite(numericProgress) && numericProgress > 0) {
        params.set("progress", String(Math.floor(numericProgress)));
    }

    // Vidy flags are opt-in: omit keys that are off instead of sending =false
    if (autoplay) {
        params.set("autoplay", "true");
    }

    if (type === "tv" || type === "anime") {
        if (nextEpisode) params.set("nextEpisode", "true");
        if (episodeSelector) params.set("episodeSelector", "true");
        if (autoplayNextEpisode) params.set("autoplayNextEpisode", "true");
    }

    const query = params.toString();
    return query ? `${VIDY_BASE_URL}${path}?${query}` : `${VIDY_BASE_URL}${path}`;
}
