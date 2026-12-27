'use client'

import { AVATAR_SHADOW, POPUP_SHADOW, POPUP_SHADOW_HOVER } from "@/lib/shadows";
import { cn } from "@/lib/utils";
import { MusicIcon, Pause, Play, Repeat, Shuffle, SkipBack, SkipForward, X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

type Track = {
    id: string;
    title: string;
    artist: string;
    src: string;
    url: string;
    previewUrl?: string;
    duration: number;
};

const TRACK_LIST = [
    { title: "Qaatil", artist: "Hasan Shams Iqbal" },
    { title: "Afsos", artist: "Anuv Jain ft. AP Dhillon" },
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

async function fetchTrackMeta(title: string): Promise<Track | null> {
    try {
        const response = await fetch(
            `https://itunes.apple.com/search?term=${encodeURIComponent(title)}&entity=song&limit=1`
        );
        const json = await response.json();
        if (!Array.isArray(json.results) || json.results.length === 0) return null;
        const result = json.results[0];
        return {
            id: String(result.trackId ?? result.collectionId ?? title),
            title,
            artist: "Unknown Artist",
            src: result.artworkUrl100 || "",
            url: result.trackViewUrl || result.collectionViewUrl || "",
            previewUrl: result.previewUrl || undefined,
            duration: Math.min(Math.max(1, Math.round(((result.trackTimeMillis ?? 30000) / 1000))), 30),
        };
    } catch {
        return null;
    }
}

const LAYOUT_SPRING = {
    type: "spring",
    stiffness: 600,
    damping: 46,
    mass: 0.9,
} as const;

const SKIP_BUTTON_CLASS =
    "inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:pointer-events-none disabled:opacity-40";

const SPOTIFY_GREEN = "text-[#1DB954] hover:text-[#1DB954]";

function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function MusicButton() {
    const [isOpen, setIsOpen] = useState(false)
    const [isPlaying, setIsPlaying] = useState(false)
    const [progress, setProgress] = useState(0)
    const [tracks, setTracks] = useState<Track[]>([])
    const [isLoadingTracks, setIsLoadingTracks] = useState(true)
    const [currentIndex, setCurrentIndex] = useState(0)
    const [shuffleOn, setShuffleOn] = useState(true)
    const [repeatOn, setRepeatOn] = useState(false)
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const autoPlayRef = useRef(false)

    const openCard = useCallback(() => {
        setIsOpen(true)
    }, [])

    const closeCard = useCallback(() => {
        setIsOpen(false)
        setIsPlaying(false)
        if (audioRef.current) {
            audioRef.current.pause()
        }
    }, [])

    useEffect(() => {
        let cancelled = false;
        const loadTracks = async () => {
            try {
                const results = await Promise.all(
                    TRACK_LIST.map(async (track) => {
                        const meta = await fetchTrackMeta(track.title);
                        if (!meta) return null;
                        return { ...track, ...meta, artist: track.artist } as Track;
                    })
                );
                if (cancelled) return;
                const loaded = results.filter(Boolean) as Track[];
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

    const tracksList = tracks;
    const safeIndex = Math.min(currentIndex, Math.max(0, tracksList.length - 1));
    const currentTrack: Track | undefined = tracksList[safeIndex];
    const currentDuration = Math.max(1, currentTrack?.duration ?? 1);
    const currentTrackId = currentTrack?.id;
    const currentPreviewUrl = currentTrack?.previewUrl;

    useEffect(() => {
        setProgress(0);
        const audio = audioRef.current;
        const shouldAutoPlay = autoPlayRef.current;
        autoPlayRef.current = false;
        if (!audio) {
            setIsPlaying(false);
            return;
        }
        audio.pause();
        audio.removeAttribute("src");
        if (!currentPreviewUrl) {
            setIsPlaying(false);
            return;
        }
        audio.src = currentPreviewUrl;
        if (shouldAutoPlay) {
            void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        } else {
            setIsPlaying(false);
        }
    }, [currentIndex, currentTrackId, currentPreviewUrl]);

    const goToTrack = useCallback((nextIndex: number) => {
        if (tracksList.length === 0) return;
        const audio = audioRef.current;
        autoPlayRef.current = isPlaying || (audio ? !audio.paused && !audio.ended : false);
        setCurrentIndex(((nextIndex % tracksList.length) + tracksList.length) % tracksList.length);
        setProgress(0);
    }, [tracksList.length, isPlaying])

    const randomIndex = useCallback(() => {
        if (tracksList.length < 2) return currentIndex;
        let index = currentIndex;
        while (index === currentIndex) {
            index = Math.floor(Math.random() * tracksList.length);
        }
        return index;
    }, [currentIndex, tracksList.length])

    const previousTrack = useCallback(() => goToTrack(currentIndex - 1), [goToTrack, currentIndex])
    const nextTrack = useCallback(() => {
        if (shuffleOn) {
            goToTrack(randomIndex());
        } else {
            goToTrack(currentIndex + 1);
        }
    }, [shuffleOn, randomIndex, goToTrack, currentIndex])

    const toggleShuffle = useCallback(() => setShuffleOn((value) => !value), [])
    const toggleRepeat = useCallback(() => setRepeatOn((value) => !value), [])

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const handleEnded = () => {
            if (repeatOn) {
                audio.currentTime = 0;
                setProgress(0);
                void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
                return;
            }
            if (shuffleOn) {
                goToTrack(randomIndex());
            } else {
                goToTrack(currentIndex + 1);
            }
        };
        audio.addEventListener("ended", handleEnded);
        return () => audio.removeEventListener("ended", handleEnded);
    }, [repeatOn, shuffleOn, randomIndex, goToTrack, currentIndex]);

    const togglePlay = useCallback(() => {
        const audio = audioRef.current;
        if (!audio || !currentPreviewUrl) return;
        if (audio.paused) {
            if (!audio.src) {
                audio.src = currentPreviewUrl;
            }
            void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        } else {
            audio.pause();
            setIsPlaying(false);
        }
    }, [currentPreviewUrl])

    useEffect(() => {
        if (!isOpen || !isPlaying) return;
        const interval = window.setInterval(() => {
            setProgress((current) => (current >= currentDuration ? 0 : current + 1));
        }, 1000);
        return () => window.clearInterval(interval);
    }, [isOpen, isPlaying, currentDuration]);

    const progressPercent = (progress / currentDuration) * 100;

    const pillLabel = currentTrack
        ? `Play ${currentTrack.title} by ${currentTrack.artist}`
        : isLoadingTracks
          ? "Loading music"
          : "No tracks available";

    return (
        <MotionConfig reducedMotion="user">
            <div className="flex h-full w-full items-center justify-center px-4">
                <audio ref={audioRef} preload="none" />
                <motion.div
                    layout
                    transition={LAYOUT_SPRING}
                    whileTap={isOpen ? undefined : { scale: 0.985 }}
                    onClick={() => {
                        if (isOpen) {
                            closeCard();
                        } else {
                            openCard();
                        }
                    }}
                    role={isOpen ? undefined : "button"}
                    tabIndex={isOpen ? undefined : 0}
                    aria-label={isOpen ? undefined : pillLabel}
                    aria-haspopup={isOpen ? undefined : "dialog"}
                    aria-expanded={isOpen ? undefined : false}
                    onKeyDown={(event) => {
                        if (isOpen) return;
                        if (event.key !== "Enter" && event.key !== " ") return;
                        event.preventDefault();
                        openCard();
                    }}
                    className={cn(
                        "group relative flex w-full max-w-sm cursor-pointer flex-col overflow-hidden bg-neutral-900 text-left text-neutral-100",
                        POPUP_SHADOW,
                        "transition-[background-color,box-shadow,border-radius] duration-300 ease-out",
                        "hover:bg-neutral-800/80",
                        POPUP_SHADOW_HOVER,
                        isOpen
                            ? "gap-5 rounded-4xl p-5"
                            : "rounded-[3rem] p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950",
                    )}
                >
                    <motion.div
                        layout="position"
                        transition={LAYOUT_SPRING}
                        className="flex min-w-0 items-center gap-4"
                    >
                        <motion.span
                            layout="position"
                            transition={LAYOUT_SPRING}
                            className={cn(
                                "relative size-16 shrink-0 overflow-hidden bg-neutral-800 transition-[border-radius] duration-300 ease-out",
                                isOpen ? "rounded-2xl" : "rounded-[2rem]",
                                AVATAR_SHADOW,
                            )}
                        >
                            {currentTrack?.src ? (
                                <img
                                    src={currentTrack.src}
                                    alt=""
                                    draggable={false}
                                    className={cn(
                                        "h-full w-full object-cover transition-transform duration-500 ease-out",
                                        !isOpen && "group-hover:scale-[1.06]",
                                    )}
                                />
                            ) : (
                                <span className="flex h-full w-full items-center justify-center text-neutral-500">
                                    <MusicIcon size={22} strokeWidth={2} aria-hidden="true" />
                                </span>
                            )}
                        </motion.span>

                        <motion.span
                            layout="position"
                            transition={LAYOUT_SPRING}
                            className="flex min-w-0 flex-col"
                        >
                            <span className="truncate text-xl font-bold leading-7 tracking-tight text-white">
                                {currentTrack?.title ?? (isLoadingTracks ? "Loading…" : "No tracks available")}
                            </span>
                            <span className="truncate text-[15px] leading-5 text-neutral-400">
                                {currentTrack?.artist ?? (isLoadingTracks ? "Fetching tracks" : "")}
                            </span>
                        </motion.span>

                        <motion.div
                            layout
                            transition={LAYOUT_SPRING}
                            role={isOpen ? "button" : undefined}
                            tabIndex={isOpen ? 0 : -1}
                            aria-label={isOpen ? "Close profile card" : undefined}
                            onClick={(event) => {
                                if (!isOpen) return;
                                event.stopPropagation();
                                closeCard();
                            }}
                            onKeyDown={(event) => {
                                if (!isOpen) return;
                                if (event.key !== "Enter" && event.key !== " ") return;
                                event.preventDefault();
                                event.stopPropagation();
                                closeCard();
                            }}
                            whileHover={isOpen ? { scale: 1.06 } : undefined}
                            whileTap={isOpen ? { scale: 0.94 } : undefined}
                            className={cn(
                                "ml-auto inline-flex shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-neutral-300 transition-colors duration-200 hover:bg-white/[0.1] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70",
                                POPUP_SHADOW,
                                isOpen
                                    ? "size-8 cursor-pointer self-start"
                                    : "pointer-events-none size-11 self-center group-hover:bg-white/[0.1] group-hover:text-white",
                            )}
                        >
                            <span className="relative flex size-[18px] items-center justify-center">
                                <AnimatePresence initial={false}>
                                    {isOpen ? (
                                        <motion.span
                                            key="close"
                                            initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
                                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                            exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
                                            transition={{ duration: 0.18, ease: "easeOut" }}
                                            className="absolute inset-0 flex items-center justify-center"
                                        >
                                            <X size={16} strokeWidth={2.25} aria-hidden="true" />
                                        </motion.span>
                                    ) : (
                                        <motion.span
                                            key="music"
                                            initial={{ opacity: 0, scale: 0.5, rotate: 45 }}
                                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                            exit={{ opacity: 0, scale: 0.5, rotate: -45 }}
                                            transition={{ duration: 0.18, ease: "easeOut" }}
                                            className="absolute inset-0 flex items-center justify-center"
                                        >
                                            <MusicIcon size={18} strokeWidth={2} aria-hidden="true" />
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </span>
                        </motion.div>
                    </motion.div>

                    <AnimatePresence initial={false} mode="popLayout">
                        {isOpen && (
                            <motion.div
                                key="player-controls"
                                layout
                                transition={LAYOUT_SPRING}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    transition: { delay: 0.12, duration: 0.3, ease: "easeOut" },
                                }}
                                exit={{
                                    opacity: 0,
                                    y: 8,
                                    transition: { duration: 0.14, ease: "easeOut" },
                                }}
                                onClick={(event) => event.stopPropagation()}
                                className="flex cursor-default flex-col gap-4"
                            >
                                <div className="flex flex-col gap-2">
                                    <div className="relative flex h-5 w-full items-center">
                                        <div
                                            aria-hidden="true"
                                            className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10"
                                        >
                                            <motion.div
                                                className="absolute inset-y-0 left-0 rounded-full bg-white"
                                                animate={{ width: `${progressPercent}%` }}
                                                transition={{ duration: 0.25, ease: "easeOut" }}
                                            />
                                        </div>
                                        <input
                                            type="range"
                                            min={0}
                                            max={currentDuration}
                                            step={1}
                                            value={progress}
                                            disabled={!currentTrack}
                                            onChange={(event) => setProgress(Number(event.target.value))}
                                            aria-label="Seek"
                                            aria-valuetext={`${formatTime(progress)} of ${formatTime(currentDuration)}`}
                                            className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:-mt-[3px] [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.25)] [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-200 [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-xs font-medium tabular-nums text-neutral-400">
                                        <span>{formatTime(progress)}</span>
                                        <span>{formatTime(currentDuration)}</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-center gap-5">
                                    <motion.button
                                        type="button"
                                        onClick={toggleShuffle}
                                        aria-label="Shuffle"
                                        aria-pressed={shuffleOn}
                                        whileHover={{ scale: 1.08 }}
                                        whileTap={{ scale: 0.92 }}
                                        className={cn(
                                            SKIP_BUTTON_CLASS,
                                            "relative",
                                            shuffleOn ? SPOTIFY_GREEN : "text-neutral-400 hover:text-white",
                                        )}
                                    >
                                        <Shuffle size={18} strokeWidth={2} aria-hidden="true" />
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                "absolute bottom-0.5 size-1 rounded-full bg-[#1DB954] transition-opacity duration-200",
                                                shuffleOn ? "opacity-100" : "opacity-0",
                                            )}
                                        />
                                    </motion.button>
                                    <motion.button
                                        type="button"
                                        onClick={previousTrack}
                                        aria-label="Previous track"
                                        disabled={tracksList.length === 0}
                                        whileHover={{ scale: 1.08 }}
                                        whileTap={{ scale: 0.92 }}
                                        className={SKIP_BUTTON_CLASS}
                                    >
                                        <SkipBack size={20} strokeWidth={2} aria-hidden="true" />
                                    </motion.button>
                                    <motion.button
                                        type="button"
                                        onClick={togglePlay}
                                        aria-label={isPlaying ? "Pause" : "Play"}
                                        disabled={!currentTrack?.previewUrl}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-950 transition-colors duration-200 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 disabled:cursor-default disabled:opacity-50"
                                    >
                                        <span className="relative flex size-5 items-center justify-center">
                                            <AnimatePresence initial={false}>
                                                {isPlaying ? (
                                                    <motion.span
                                                        key="pause"
                                                        initial={{ opacity: 0, scale: 0.4 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.4 }}
                                                        transition={{ duration: 0.16, ease: "easeOut" }}
                                                        className="absolute inset-0 flex items-center justify-center"
                                                    >
                                                        <Pause
                                                            size={20}
                                                            strokeWidth={2}
                                                            fill="currentColor"
                                                            aria-hidden="true"
                                                        />
                                                    </motion.span>
                                                ) : (
                                                    <motion.span
                                                        key="play"
                                                        initial={{ opacity: 0, scale: 0.4 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.4 }}
                                                        transition={{ duration: 0.16, ease: "easeOut" }}
                                                        className="absolute inset-0 flex items-center justify-center"
                                                    >
                                                        <Play
                                                            size={20}
                                                            strokeWidth={2}
                                                            fill="currentColor"
                                                            aria-hidden="true"
                                                            className="translate-x-[1px]"
                                                        />
                                                    </motion.span>
                                                )}
                                            </AnimatePresence>
                                        </span>
                                    </motion.button>
                                    <motion.button
                                        type="button"
                                        onClick={nextTrack}
                                        aria-label="Next track"
                                        disabled={tracksList.length === 0}
                                        whileHover={{ scale: 1.08 }}
                                        whileTap={{ scale: 0.92 }}
                                        className={SKIP_BUTTON_CLASS}
                                    >
                                        <SkipForward size={20} strokeWidth={2} aria-hidden="true" />
                                    </motion.button>
                                    <motion.button
                                        type="button"
                                        onClick={toggleRepeat}
                                        aria-label="Repeat"
                                        aria-pressed={repeatOn}
                                        whileHover={{ scale: 1.08 }}
                                        whileTap={{ scale: 0.92 }}
                                        className={cn(
                                            SKIP_BUTTON_CLASS,
                                            repeatOn ? SPOTIFY_GREEN : "text-neutral-400 hover:text-white",
                                        )}
                                    >
                                        <Repeat size={18} strokeWidth={2} aria-hidden="true" />
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </MotionConfig>
    );
}
