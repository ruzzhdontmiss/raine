"use client";

import { useEffect, useRef, useState } from "react";
import { buildVidyUrl } from "@/lib/vidy";

export default function VidyPlayer({
    tmdbId,
    id,
    type = "movie",
    season = 1,
    episode = 1,
    color = "7fb3d5",
    progress = 0,
    autoplay = true,
    nextEpisode = false,
    episodeSelector = false,
    autoplayNextEpisode = false,
    onTimeUpdate,
    onEnded,
    onPlay,
    onPause,
    onMediaData,
    onFallback,
}) {
    const [useFallback, setUseFallback] = useState(false);
    const iframeRef = useRef(null);
    const callbacksRef = useRef({ onTimeUpdate, onEnded, onPlay, onPause, onMediaData, onFallback });
    callbacksRef.current = { onTimeUpdate, onEnded, onPlay, onPause, onMediaData, onFallback };

    useEffect(() => {
        if (useFallback) {
            callbacksRef.current.onFallback?.();
            return;
        }

        const handleMessage = (event) => {
            // Ignore messages that do not come from this Vidy iframe
            if (iframeRef.current?.contentWindow && event.source !== iframeRef.current.contentWindow) {
                return;
            }
            if (typeof event.data !== "string") return;

            let payload;
            try {
                payload = JSON.parse(event.data);
            } catch (e) {
                return;
            }
            if (!payload || typeof payload !== "object") return;

            if (payload.type === "MEDIA_DATA") {
                callbacksRef.current.onMediaData?.(payload.data, payload);
                return;
            }

            if (payload.event === "timeupdate") {
                callbacksRef.current.onTimeUpdate?.(payload.currentTime, payload.duration, payload);
            } else if (payload.event === "ended") {
                callbacksRef.current.onEnded?.(payload);
            } else if (payload.event === "play") {
                callbacksRef.current.onPlay?.(payload);
            } else if (payload.event === "pause") {
                callbacksRef.current.onPause?.(payload);
            }
        };

        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, [useFallback]);

    const mediaId = id ?? tmdbId;

    if (!mediaId) {
        return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", color: "rgba(255,255,255,0.5)" }}>
                Content unavailable
            </div>
        );
    }

    if (useFallback) {
        return (
            <video
                src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                controls
                autoPlay
                controlsList="nodownload"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                onTimeUpdate={(e) => onTimeUpdate?.(e.target.currentTime, e.target.duration)}
                onEnded={onEnded}
                onPlay={onPlay}
                onPause={onPause}
            />
        );
    }

    const src = buildVidyUrl({
        type,
        id: mediaId,
        season,
        episode,
        color,
        progress,
        autoplay,
        nextEpisode,
        episodeSelector,
        autoplayNextEpisode,
    });

    return (
        <iframe
            ref={iframeRef}
            src={src}
            width="100%"
            height="100%"
            frameBorder="0"
            allowFullScreen
            allow="encrypted-media; autoplay *; fullscreen *"
            style={{ width: "100%", height: "100%", border: 0, display: "block" }}
            onError={() => setUseFallback(true)}
        ></iframe>
    );
}
