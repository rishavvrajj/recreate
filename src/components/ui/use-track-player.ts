"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type TrackMeta = {
    src: string;
    previewUrl?: string;
    duration: number;
};

export type Track = { title: string; artist: string } & TrackMeta;

export const TRACK_LIST: { title: string; artist: string }[] = [
    { title: "Qaatil", artist: "Hasan Shams Iqbal" },
    { title: "Takkne", artist: "SARRB, Starboy X, Agaazz" },
    { title: "Alfaaz", artist: "Hamza Malik x Zain Zohaib" },
    { title: "Kasoor (Acoustic)", artist: "Prateek Kuhad" },
    { title: "Nazr-e-Karam", artist: "Aditya Rikhari ft. Shreya Ghoshal" },
    { title: "Wishes", artist: "Hasan Raheem ft. Talwiinder" },
    { title: "Majboor", artist: "Sheheryar Rehan x Zoha Waseem" },
    { title: "Nadaaniyan", artist: "Akshath" },
    { title: "Tum Se", artist: "AUR" },
    { title: "Har Hadh", artist: "Goldie Sohel" },
    { title: "Hasrat", artist: "Aviren" },
];

async function fetchTrackMeta(title: string): Promise<TrackMeta | null> {
    try {
        const response = await fetch(
            `https://itunes.apple.com/search?term=${encodeURIComponent(title)}&entity=song&limit=1`,
        );
        const json = await response.json();
        if (!Array.isArray(json.results) || json.results.length === 0) return null;
        const result = json.results[0];
        return {
            src: result.artworkUrl100 || "",
            previewUrl: result.previewUrl || undefined,
            duration: Math.min(Math.max(1, Math.round(((result.trackTimeMillis ?? 30000) / 1000))), 30),
        };
    } catch {
        return null;
    }
}

function wrapIndex(index: number, length: number) {
    return ((index % length) + length) % length;
}

/** Owns track loading, audio playback, progress, shuffle and repeat state. */
export function useTrackPlayer(isOpen: boolean) {
    const [tracks, setTracks] = useState<Track[]>([]);
    const [isLoadingTracks, setIsLoadingTracks] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [shuffleOn, setShuffleOn] = useState(true);
    const [repeatOn, setRepeatOn] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const autoPlayRef = useRef(false);

    useEffect(() => {
        let cancelled = false;
        const loadTracks = async () => {
            try {
                const results = await Promise.all(
                    TRACK_LIST.map(async (track) => {
                        const meta = await fetchTrackMeta(track.title);
                        return meta ? { ...track, ...meta } : null;
                    }),
                );
                if (cancelled) return;
                const loaded = results.filter((track): track is Track => track !== null);
                if (loaded.length > 0) setTracks(loaded);
            } finally {
                if (!cancelled) setIsLoadingTracks(false);
            }
        };
        loadTracks();
        return () => {
            cancelled = true;
        };
    }, []);

    const currentTrack = tracks[Math.min(currentIndex, Math.max(0, tracks.length - 1))];
    const currentDuration = Math.max(1, currentTrack?.duration ?? 1);
    const currentPreviewUrl = currentTrack?.previewUrl;

    const playAudio = useCallback(() => {
        const audio = audioRef.current;
        if (!audio) return;
        void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        const shouldAutoPlay = autoPlayRef.current;
        autoPlayRef.current = false;

        if (!audio) {
            queueMicrotask(() => setIsPlaying(false));
            return;
        }
        audio.pause();
        audio.removeAttribute("src");
        if (!currentPreviewUrl) {
            queueMicrotask(() => setIsPlaying(false));
            return;
        }
        audio.src = currentPreviewUrl;
        if (shouldAutoPlay) {
            playAudio();
        } else {
            queueMicrotask(() => setIsPlaying(false));
        }
    }, [currentIndex, currentPreviewUrl, playAudio]);

    const goToTrack = useCallback(
        (nextIndex: number) => {
            if (tracks.length === 0) return;
            const audio = audioRef.current;
            autoPlayRef.current = isPlaying || (audio ? !audio.paused && !audio.ended : false);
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
    const nextTrack = useCallback(() => {
        goToTrack(shuffleOn ? randomIndex() : currentIndex + 1);
    }, [shuffleOn, randomIndex, goToTrack, currentIndex]);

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
            nextTrack();
        };
        audio.addEventListener("ended", handleEnded);
        return () => audio.removeEventListener("ended", handleEnded);
    }, [repeatOn, nextTrack, playAudio]);

    const togglePlay = useCallback(() => {
        const audio = audioRef.current;
        if (!audio || !currentPreviewUrl) return;
        if (audio.paused) {
            if (!audio.src) {
                audio.src = currentPreviewUrl;
            }
            playAudio();
        } else {
            audio.pause();
            setIsPlaying(false);
        }
    }, [currentPreviewUrl, playAudio]);

    const stop = useCallback(() => {
        setIsPlaying(false);
        audioRef.current?.pause();
    }, []);

    useEffect(() => {
        if (!isOpen || !isPlaying) return;
        const interval = window.setInterval(() => {
            setProgress((current) => (current >= currentDuration ? 0 : current + 1));
        }, 1000);
        return () => window.clearInterval(interval);
    }, [isOpen, isPlaying, currentDuration]);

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
        onSeek: setProgress,
        goToPrevious: previousTrack,
        goToNext: nextTrack,
        togglePlay,
        toggleShuffle,
        toggleRepeat,
        stop,
    };
}
