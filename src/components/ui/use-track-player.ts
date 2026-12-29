"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const PLAYBACK_VOLUME = 0.5;

export type TrackMeta = {
    src: string;
    previewUrl?: string;
    duration?: number;
    album?: string;
    albumUrl?: string;
    artistUrl?: string;
    artistImage?: string;
    trackUrl?: string;
};

export type Track = {
    title: string;
    artist: string;
    audioUrl: string;
    duration: number;
} & TrackMeta;

export const TRACK_LIST: {
    title: string;
    artist: string;
    audioUrl: string;
    duration: number;
}[] = [
    { title: "Qaatil", artist: "Hasan S. Iqbal", audioUrl: "/audio/qaatil.m4a", duration: 148 },
    { title: "Zulfein", artist: "Mehul Mahesh, Dj AYnik", audioUrl: "/audio/zulfein.m4a", duration: 199 },
    { title: "Dekho Na", artist: "Saksham, Smriti Thakur", audioUrl: "/audio/dekho-na.m4a", duration: 241 },
    { title: "Bairi Piya", artist: "Shreya Ghoshal", audioUrl: "/audio/bairi-piya.m4a", duration: 236 },
    { title: "Nai Rehna", artist: "Apoorv Nair & Abhishek Thapa", audioUrl: "/audio/nai-rehna.m4a", duration: 235 },
];

/**
 * iTunes search results don't include artist photos, so map the official
 * Apple Music artist artwork assets used by the catalog.
 */
const ARTIST_IMAGES: Record<string, string> = {
    Qaatil: "/artists/hasan-s-iqbal.png",
};

async function fetchTrackMeta(title: string, artist: string): Promise<TrackMeta | null> {
    try {
        const response = await fetch(
            `https://itunes.apple.com/search?term=${encodeURIComponent(`${title} ${artist}`)}&entity=song&limit=1`,
        );
        const json = await response.json();
        if (!Array.isArray(json.results) || json.results.length === 0) return null;
        const result = json.results[0];
        return {
            src: result.artworkUrl100 || "",
            previewUrl: result.previewUrl || undefined,
            duration: Math.max(1, Math.round((result.trackTimeMillis ?? 0) / 1000)),
            album: result.collectionName || undefined,
            albumUrl: result.collectionViewUrl || undefined,
            artistUrl: result.artistViewUrl || undefined,
            artistImage: ARTIST_IMAGES[title],
            trackUrl: result.trackViewUrl || undefined,
        };
    } catch {
        return null;
    }
}

let trackCatalogRequest: Promise<Track[]> | null = null;

/** Fetches the real iTunes catalog once and shares it between components. */
export function fetchTrackCatalog(): Promise<Track[]> {
    if (!trackCatalogRequest) {
        trackCatalogRequest = Promise.all(
            TRACK_LIST.map(async (track) => {
                const meta = await fetchTrackMeta(track.title, track.artist);
                return meta
                    ? { ...meta, ...track }
                    : { src: "", artistImage: ARTIST_IMAGES[track.title], ...track };
            }),
        );
    }
    return trackCatalogRequest;
}

/** Loads the shared iTunes catalog for any component that needs real track data. */
export function useTrackCatalog() {
    const [tracks, setTracks] = useState<Track[]>([]);
    const [isLoadingTracks, setIsLoadingTracks] = useState(true);

    useEffect(() => {
        let cancelled = false;
        fetchTrackCatalog()
            .then((loaded) => {
                if (!cancelled && loaded.length > 0) setTracks(loaded);
            })
            .finally(() => {
                if (!cancelled) setIsLoadingTracks(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    return { tracks, isLoadingTracks };
}

function wrapIndex(index: number, length: number) {
    return ((index % length) + length) % length;
}

/**
 * Owns full-length audio playback, real-time progress, seeking, shuffle and
 * repeat state for the music player.
 */
export function useTrackPlayer() {
    const { tracks, isLoadingTracks } = useTrackCatalog();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [shuffleOn, setShuffleOn] = useState(true);
    const [repeatOn, setRepeatOn] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const autoPlayRef = useRef(false);

    const currentTrack = tracks[Math.min(currentIndex, Math.max(0, tracks.length - 1))];
    const currentSource = currentTrack?.audioUrl ?? currentTrack?.previewUrl;
    const currentDuration = Math.max(1, duration || currentTrack?.duration || 1);

    useEffect(() => {
        if (audioRef.current) audioRef.current.volume = PLAYBACK_VOLUME;
    }, []);

    const playAudio = useCallback(() => {
        const audio = audioRef.current;
        if (!audio) return;
        if (audio.ended) audio.currentTime = 0;
        audio.volume = PLAYBACK_VOLUME;
        void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }, []);

    // Load the current track and optionally start it automatically.
    useEffect(() => {
        const audio = audioRef.current;
        const shouldAutoPlay = autoPlayRef.current;
        autoPlayRef.current = false;

        if (!audio) {
            queueMicrotask(() => setIsPlaying(false));
            return;
        }
        audio.pause();
        if (!currentSource) {
            audio.removeAttribute("src");
            audio.load();
            queueMicrotask(() => {
                setProgress(0);
                setDuration(0);
                setIsPlaying(false);
            });
            return;
        }
        audio.src = currentSource;
        audio.load();
        audio.volume = PLAYBACK_VOLUME;
        queueMicrotask(() => {
            setProgress(0);
            setDuration(currentTrack?.duration ?? 0);
            if (shouldAutoPlay) {
                playAudio();
            } else {
                setIsPlaying(false);
            }
        });
    }, [currentSource, currentTrack?.duration, playAudio]);

    // Keep React state in sync with the real audio element's timeline.
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateProgress = () => setProgress(audio.currentTime || 0);
        const updateDuration = () => {
            if (Number.isFinite(audio.duration) && audio.duration > 0) {
                setDuration(audio.duration);
            }
        };
        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);

        audio.addEventListener("timeupdate", updateProgress);
        audio.addEventListener("durationchange", updateDuration);
        audio.addEventListener("loadedmetadata", updateDuration);
        audio.addEventListener("seeked", updateProgress);
        audio.addEventListener("play", handlePlay);
        audio.addEventListener("pause", handlePause);
        return () => {
            audio.removeEventListener("timeupdate", updateProgress);
            audio.removeEventListener("durationchange", updateDuration);
            audio.removeEventListener("loadedmetadata", updateDuration);
            audio.removeEventListener("seeked", updateProgress);
            audio.removeEventListener("play", handlePlay);
            audio.removeEventListener("pause", handlePause);
        };
    }, []);

    const goToTrack = useCallback(
        (nextIndex: number, autoplay?: boolean) => {
            if (tracks.length === 0) return;
            const audio = audioRef.current;
            autoPlayRef.current =
                autoplay ?? (isPlaying || (audio ? !audio.paused && !audio.ended : false));
            setCurrentIndex(wrapIndex(nextIndex, tracks.length));
            setProgress(0);
        },
        [tracks.length, isPlaying],
    );

    const randomIndex = useCallback(() => {
        if (tracks.length < 2) return currentIndex;
        let index = currentIndex;
        while (index === currentIndex) {
            index = Math.floor(Math.random() * tracks.length);
        }
        return index;
    }, [currentIndex, tracks.length]);

    const previousTrack = useCallback(() => goToTrack(currentIndex - 1), [goToTrack, currentIndex]);

    const nextTrack = useCallback(
        (autoplay?: boolean) => {
            goToTrack(shuffleOn ? randomIndex() : currentIndex + 1, autoplay);
        },
        [shuffleOn, randomIndex, goToTrack, currentIndex],
    );

    const goToNext = useCallback(() => nextTrack(), [nextTrack]);

    const toggleShuffle = useCallback(() => setShuffleOn((value) => !value), []);
    const toggleRepeat = useCallback(() => setRepeatOn((value) => !value), []);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const handleEnded = () => {
            if (repeatOn) {
                audio.currentTime = 0;
                setProgress(0);
                playAudio();
                return;
            }
            nextTrack(true);
        };
        audio.addEventListener("ended", handleEnded);
        return () => audio.removeEventListener("ended", handleEnded);
    }, [repeatOn, nextTrack, playAudio]);

    const togglePlay = useCallback(() => {
        const audio = audioRef.current;
        if (!audio || !currentSource) return;
        if (audio.paused) {
            if (!audio.src) audio.src = currentSource;
            playAudio();
        } else {
            audio.pause();
            setIsPlaying(false);
        }
    }, [currentSource, playAudio]);

    const seek = useCallback(
        (value: number) => {
            const audio = audioRef.current;
            const max =
                audio && Number.isFinite(audio.duration) && audio.duration > 0
                    ? audio.duration
                    : duration;
            const next = Math.min(Math.max(0, value), Math.max(0, max || value));
            setProgress(next);
            if (!audio) return;
            try {
                audio.currentTime = next;
            } catch {
                // Metadata may still be loading; the next timeline event will reconcile.
            }
        },
        [duration],
    );

    const stop = useCallback(() => {
        setIsPlaying(false);
        audioRef.current?.pause();
    }, []);

    return {
        audioRef,
        currentTrack,
        currentDuration,
        progress,
        progressPercent: (progress / currentDuration) * 100,
        isLoadingTracks,
        isPlaying,
        shuffleOn,
        repeatOn,
        hasTracks: tracks.length > 0,
        onSeek: seek,
        goToPrevious: previousTrack,
        goToNext,
        togglePlay,
        toggleShuffle,
        toggleRepeat,
        stop,
    };
}
