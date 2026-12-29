'use client';

import { AVATAR_SHADOW, POPUP_SHADOW } from "@/lib/shadows";
import { CARD_SURFACE } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import {
    Check,
    ChevronRight,
    ChevronsUpDown,
    CornerDownLeft,
    Flower2,
    ListMinus,
    ListMusic,
    ListPlus,
    Music2,
    Pause,
    Play,
    Send,
    SquarePen,
    type LucideIcon,
} from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { PLAYBACK_VOLUME, useTrackCatalog, type Track } from "./use-track-player";

type MenuItem = {
    id: "play" | "queue" | "playlist" | "remove" | "post" | "share" | "album" | "artist";
    label: string;
    icon?: LucideIcon;
    thumb?: "album" | "artist";
    hasSubmenu?: boolean;
    dividerAfter?: boolean;
};

type Playlist = {
    id: string;
    name: string;
    trackIndexes: number[];
    fallbackArt: string;
    flower?: boolean;
};

const MENU_ITEMS: MenuItem[] = [
    { id: "play", label: "Play", icon: Play, dividerAfter: true },
    { id: "queue", label: "Add to Queue", icon: ListPlus },
    { id: "playlist", label: "Add to Playlist", icon: ListMusic, hasSubmenu: true },
    { id: "remove", label: "Remove from Playlist", icon: ListMinus, dividerAfter: true },
    { id: "post", label: "Post", icon: SquarePen },
    { id: "share", label: "Share", icon: Send, dividerAfter: true },
    { id: "album", label: "View Album", thumb: "album" },
    { id: "artist", label: "View Artist", thumb: "artist", dividerAfter: true },
];

/** The menu targets the first real track in the shared iTunes catalog. */
const CONTEXT_TRACK_INDEX = 0;

/** Rishav's website — used by the Post and Share actions. */
const SITE_URL = "https://recreate-murex.vercel.app/";
const SITE_TITLE = "Rishav Raj — reverse-engineering designs to learn";
const SITE_SHARE_TEXT =
    "I reverse-engineer designs I like and rebuild them to learn. Check out my website:";

/**
 * Playlists reference real tracks from TRACK_LIST; indexes are into the loaded
 * catalog. The context track (0, Qaatil) starts outside every playlist so
 * "Add to Playlist" visibly adds it, while the remaining tracks — Zulfein,
 * Dekho Na, Bairi Piya and Nai Rehna — fill the lists.
 */
const PLAYLIST_DEFS: Playlist[] = [
    {
        id: "summer",
        name: "Summer",
        trackIndexes: [1, 2, 3, 4],
        fallbackArt: "bg-gradient-to-br from-[#ffd27a] via-[#ff9d7a] to-[#f56a8f]",
    },
    {
        id: "favorites",
        name: "Favorites",
        trackIndexes: [2, 4],
        fallbackArt: "bg-gradient-to-br from-[#faf8f4] via-[#e2ded7] to-[#b9b4ab]",
    },
    {
        id: "montreal",
        name: "Montreal",
        trackIndexes: [4],
        fallbackArt: "bg-gradient-to-br from-[#dbe7ec] via-[#a9c2cf] to-[#587c92]",
        flower: true,
    },
    {
        id: "aux",
        name: "aux",
        trackIndexes: [1, 2, 4],
        fallbackArt: "bg-gradient-to-br from-[#b9efe2] via-[#6ccfbb] to-[#2b8f7d]",
    },
    {
        id: "spring",
        name: "Spring",
        trackIndexes: [3],
        fallbackArt: "bg-gradient-to-br from-[#eef2f4] via-[#c9d7df] to-[#d9b6bd]",
    },
];

function formatPlaylistDuration(totalSeconds: number) {
    if (totalSeconds <= 0) return "";
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    return `${minutes}m`;
}

function playlistDuration(playlist: Playlist, tracks: Track[]) {
    return playlist.trackIndexes.reduce((total, index) => {
        const track = tracks[index];
        return total + (track?.duration ?? 0);
    }, 0);
}

const ROW_BASE =
    "group flex w-full cursor-pointer items-center gap-2 rounded-[0.6rem] px-2 text-left text-xs font-medium leading-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:focus-visible:ring-white/70 @min-[380px]:gap-2.5 @min-[380px]:rounded-[0.7rem] @min-[380px]:px-2.5 @min-[380px]:text-[13px] @min-[520px]:rounded-xl @min-[520px]:px-3 @min-[520px]:text-sm";

const ROW_HEIGHT = "h-7 @min-[520px]:h-8";

const ROW_ACTIVE =
    "bg-neutral-200/70 text-neutral-950 dark:bg-white/[0.07] dark:text-white";

const ICON_CLASS =
    "shrink-0 transition-transform duration-200 ease-out group-hover:scale-110 group-focus-visible:scale-110";

const MENU_ICON_SIZE = "size-4 @min-[380px]:size-[17px] @min-[520px]:size-[18px]";

const DIVIDER_CLASS =
    "my-0.5 h-px bg-neutral-950/[0.06] dark:bg-white/[0.07]";

export function TrackMenu() {
    const { tracks, isLoadingTracks } = useTrackCatalog();
    const contextTrack = tracks[CONTEXT_TRACK_INDEX];
    const [highlightedMenu, setHighlightedMenu] = useState<string | null>("playlist");
    const [submenuOpen, setSubmenuOpen] = useState(true);
    const [highlightedPlaylist, setHighlightedPlaylist] = useState<string | null>("favorites");
    const [playlists, setPlaylists] = useState<Playlist[]>(() =>
        PLAYLIST_DEFS.map((playlist) => ({ ...playlist, trackIndexes: [...playlist.trackIndexes] })),
    );
    const [queueCount, setQueueCount] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [status, setStatus] = useState("");
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const queueRef = useRef<number[]>([]);

    useEffect(() => {
        if (audioRef.current) audioRef.current.volume = PLAYBACK_VOLUME;
    }, []);

    const toggleSubmenu = useCallback(() => {
        const next = !submenuOpen;
        setSubmenuOpen(next);
        setStatus(next ? "Playlist submenu opened" : "Playlist submenu closed");
    }, [submenuOpen]);

    const markTrackUnavailable = useCallback(() => {
        setStatus(isLoadingTracks ? "Loading track" : "Track unavailable");
    }, [isLoadingTracks]);

    const togglePlay = useCallback(() => {
        if (!contextTrack?.audioUrl) {
            markTrackUnavailable();
            return;
        }
        const audio = audioRef.current;
        if (!audio) return;

        if (audio.paused) {
            audio.volume = PLAYBACK_VOLUME;
            if (!audio.src) audio.src = contextTrack.audioUrl;
            void audio
                .play()
                .then(() => {
                    setIsPlaying(true);
                    setStatus(`Playing ${contextTrack.title} by ${contextTrack.artist}`);
                })
                .catch(() => {
                    setIsPlaying(false);
                    setStatus("Could not play track");
                });
        } else {
            audio.pause();
            setIsPlaying(false);
            setStatus(`Paused ${contextTrack.title}`);
        }
    }, [contextTrack, markTrackUnavailable]);

    const addToQueue = useCallback(() => {
        if (!contextTrack) {
            markTrackUnavailable();
            return;
        }
        queueRef.current = [...queueRef.current, CONTEXT_TRACK_INDEX];
        setQueueCount(queueRef.current.length);
        setStatus(`Added ${contextTrack.title} to queue`);
    }, [contextTrack, markTrackUnavailable]);

    const handleEnded = useCallback(() => {
        const audio = audioRef.current;
        const next = queueRef.current.shift();
        setQueueCount(queueRef.current.length);
        if (next === undefined || !audio || !contextTrack?.audioUrl) {
            setIsPlaying(false);
            setStatus("Track finished");
            return;
        }
        audio.currentTime = 0;
        audio.volume = PLAYBACK_VOLUME;
        void audio
            .play()
            .then(() => {
                setIsPlaying(true);
                setStatus(`Playing ${contextTrack.title} from queue`);
            })
            .catch(() => {
                setIsPlaying(false);
                setStatus("Could not play track");
            });
    }, [contextTrack]);

    const removeFromPlaylists = useCallback(() => {
        if (!contextTrack) {
            markTrackUnavailable();
            return;
        }
        const wasInAny = playlists.some((playlist) =>
            playlist.trackIndexes.includes(CONTEXT_TRACK_INDEX),
        );
        if (!wasInAny) {
            setStatus(`${contextTrack.title} is not in any playlist`);
            return;
        }
        setPlaylists((previous) =>
            previous.map((playlist) => ({
                ...playlist,
                trackIndexes: playlist.trackIndexes.filter(
                    (index) => index !== CONTEXT_TRACK_INDEX,
                ),
            })),
        );
        setStatus(`Removed ${contextTrack.title} from playlists`);
    }, [contextTrack, markTrackUnavailable, playlists]);

    const postTrack = useCallback(() => {
        const intent = `https://x.com/intent/tweet?text=${encodeURIComponent(SITE_SHARE_TEXT)}&url=${encodeURIComponent(SITE_URL)}`;
        window.open(intent, "_blank", "noopener,noreferrer");
        setStatus("Opening X post for website");
    }, []);

    const shareTrack = useCallback(async () => {
        const shareData = {
            title: SITE_TITLE,
            text: SITE_SHARE_TEXT,
            url: SITE_URL,
        };
        if (typeof navigator.share === "function") {
            try {
                await navigator.share(shareData);
                setStatus("Shared website link");
                return;
            } catch (error) {
                if ((error as DOMException | undefined)?.name === "AbortError") return;
            }
        }
        try {
            if (!navigator.clipboard) throw new Error("Clipboard unavailable");
            await navigator.clipboard.writeText(SITE_URL);
            setStatus("Copied website link");
        } catch {
            const textarea = document.createElement("textarea");
            textarea.value = SITE_URL;
            textarea.setAttribute("readonly", "");
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.select();
            const copied = document.execCommand("copy");
            textarea.remove();
            setStatus(copied ? "Copied website link" : "Could not copy link");
        }
    }, []);

    const openExternalLink = useCallback(
        (url: string | undefined, label: string) => {
            if (!url) {
                markTrackUnavailable();
                return;
            }
            window.open(url, "_blank", "noopener,noreferrer");
            setStatus(`Opening ${label} on Apple Music`);
        },
        [markTrackUnavailable],
    );

    const togglePlaylist = useCallback(
        (playlistId: string) => {
            const playlist = playlists.find((entry) => entry.id === playlistId);
            if (!playlist) return;
            setHighlightedPlaylist(playlist.id);
            if (!contextTrack) {
                markTrackUnavailable();
                return;
            }
            const alreadyAdded = playlist.trackIndexes.includes(CONTEXT_TRACK_INDEX);
            setPlaylists((previous) =>
                previous.map((entry) =>
                    entry.id !== playlist.id
                        ? entry
                        : {
                              ...entry,
                              trackIndexes: alreadyAdded
                                  ? entry.trackIndexes.filter(
                                        (index) => index !== CONTEXT_TRACK_INDEX,
                                    )
                                  : [...entry.trackIndexes, CONTEXT_TRACK_INDEX],
                          },
                ),
            );
            setStatus(
                alreadyAdded
                    ? `Removed ${contextTrack.title} from ${playlist.name}`
                    : `Added ${contextTrack.title} to ${playlist.name}`,
            );
        },
        [contextTrack, markTrackUnavailable, playlists],
    );

    const selectItem = useCallback(
        (item: MenuItem) => {
            setHighlightedMenu(item.id);
            switch (item.id) {
                case "play":
                    togglePlay();
                    break;
                case "queue":
                    addToQueue();
                    break;
                case "playlist":
                    toggleSubmenu();
                    break;
                case "remove":
                    removeFromPlaylists();
                    break;
                case "post":
                    void postTrack();
                    break;
                case "share":
                    void shareTrack();
                    break;
                case "album":
                    openExternalLink(contextTrack?.albumUrl, "album");
                    break;
                case "artist":
                    openExternalLink(contextTrack?.artistUrl, "artist");
                    break;
            }
        },
        [
            addToQueue,
            contextTrack,
            openExternalLink,
            postTrack,
            removeFromPlaylists,
            shareTrack,
            togglePlay,
            toggleSubmenu,
        ],
    );

    return (
        <MotionConfig reducedMotion="user">
            <div className="@container flex h-full w-full items-center justify-center px-0.5 sm:px-2">
                <audio
                    ref={audioRef}
                    src={contextTrack?.audioUrl}
                    preload="metadata"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={handleEnded}
                />
                <div className="relative flex w-full max-w-[17rem] flex-col items-stretch gap-1.5 @min-[380px]:block @min-[380px]:w-[22.5rem] @min-[380px]:max-w-none @min-[520px]:w-[28.5rem]">
                    <div
                        role="group"
                        aria-label="Track actions"
                        onPointerLeave={() => setHighlightedMenu(submenuOpen ? "playlist" : null)}
                        className={cn(
                            "w-full rounded-[1.35rem] p-1.5 transition-[background-color,box-shadow] duration-300 ease-out @min-[380px]:w-52 @min-[380px]:rounded-[1.4rem] @min-[380px]:p-2 @min-[520px]:w-64 @min-[520px]:rounded-[1.5rem]",
                            CARD_SURFACE,
                            POPUP_SHADOW,
                        )}
                    >
                        {MENU_ITEMS.map((item) => {
                            const playing = item.id === "play" && isPlaying;
                            const Icon = playing ? Pause : item.icon;
                            const label = playing ? "Pause" : item.label;
                            const active = highlightedMenu === item.id;
                            const queued = item.id === "queue" && queueCount > 0;

                            return (
                                <Fragment key={item.id}>
                                    <button
                                        type="button"
                                        onClick={() => selectItem(item)}
                                        onPointerEnter={() => setHighlightedMenu(item.id)}
                                        onFocus={() => setHighlightedMenu(item.id)}
                                        aria-pressed={item.id === "play" ? isPlaying : undefined}
                                        aria-expanded={item.hasSubmenu ? submenuOpen : undefined}
                                        aria-controls={item.hasSubmenu ? "playlist-submenu" : undefined}
                                        aria-label={
                                            item.id === "album" || item.id === "artist"
                                                ? `${item.label} on Apple Music`
                                                : undefined
                                        }
                                        className={cn(
                                            ROW_BASE,
                                            ROW_HEIGHT,
                                            active
                                                ? ROW_ACTIVE
                                                : "text-neutral-700 dark:text-neutral-200",
                                        )}
                                    >
                                        {Icon && (
                                            <Icon
                                                aria-hidden="true"
                                                strokeWidth={2}
                                                className={cn(ICON_CLASS, MENU_ICON_SIZE)}
                                            />
                                        )}

                                        {item.thumb && (
                                            <span
                                                className={cn(
                                                    "inline-flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-[5px] bg-neutral-100 transition-transform duration-200 ease-out group-hover:scale-110 group-focus-visible:scale-110 dark:bg-neutral-800 @min-[380px]:size-[18px] @min-[520px]:size-5",
                                                    item.thumb === "artist" && "rounded-full",
                                                    AVATAR_SHADOW,
                                                )}
                                            >
                                                {contextTrack?.src ? (
                                                    <img
                                                        src={
                                                            item.thumb === "artist"
                                                                ? (contextTrack.artistImage ??
                                                                  contextTrack.src)
                                                                : contextTrack.src
                                                        }
                                                        alt=""
                                                        width={100}
                                                        height={100}
                                                        draggable={false}
                                                        className="h-full w-full select-none object-cover"
                                                    />
                                                ) : (
                                                    <Music2
                                                        aria-hidden="true"
                                                        strokeWidth={2}
                                                        className="size-2.5 text-neutral-500 @min-[520px]:size-3"
                                                    />
                                                )}
                                            </span>
                                        )}

                                        <span className="min-w-0 flex-1 truncate">{label}</span>

                                        {queued && (
                                            <span className="inline-flex shrink-0 items-center justify-center">
                                                <Check
                                                    aria-hidden="true"
                                                    strokeWidth={2.5}
                                                    className="size-3.5 @min-[520px]:size-4"
                                                />
                                            </span>
                                        )}

                                        {item.hasSubmenu && (
                                            <ChevronRight
                                                aria-hidden="true"
                                                strokeWidth={2}
                                                className="size-3.5 shrink-0 opacity-50 transition-transform duration-200 ease-out group-hover:translate-x-0.5 @min-[520px]:size-4"
                                            />
                                        )}
                                    </button>

                                    {item.dividerAfter && <div aria-hidden="true" className={DIVIDER_CLASS} />}
                                </Fragment>
                            );
                        })}

                        <div
                            aria-hidden="true"
                            className="mt-0.5 flex items-center justify-between px-2 pb-0.5 pt-1 text-[9px] font-semibold uppercase leading-none tracking-[0.14em] text-neutral-400 dark:text-neutral-500 @min-[380px]:px-2.5 @min-[520px]:px-3 @min-[520px]:text-[10px]"
                        >
                            <span className="inline-flex items-center gap-1">
                                <ChevronsUpDown
                                    strokeWidth={2}
                                    className="size-3 @min-[380px]:size-3.5"
                                />
                                Navigate
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <CornerDownLeft
                                    strokeWidth={2}
                                    className="size-3 @min-[380px]:size-3.5"
                                />
                                Confirm
                            </span>
                        </div>
                    </div>

                    <AnimatePresence initial={false}>
                        {submenuOpen && (
                            <motion.div
                                key="playlist-submenu"
                                id="playlist-submenu"
                                role="group"
                                aria-label="Playlists"
                                initial={{ opacity: 0, scale: 0.96 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                transition={{ duration: 0.16, ease: "easeOut" }}
                                onPointerLeave={() => setHighlightedPlaylist("favorites")}
                                className={cn(
                                    "z-20 w-48 self-end origin-top-right rounded-[1.25rem] p-1.5 transition-[background-color,box-shadow] duration-300 ease-out @min-[380px]:absolute @min-[380px]:left-[13.5rem] @min-[380px]:top-[69px] @min-[380px]:w-36 @min-[380px]:origin-top-left @min-[380px]:rounded-[1.3rem] @min-[380px]:p-2 @min-[520px]:left-[16.5rem] @min-[520px]:top-[77px] @min-[520px]:w-48 @min-[520px]:rounded-[1.4rem]",
                                    CARD_SURFACE,
                                    POPUP_SHADOW,
                                )}
                            >
                                {playlists.map((playlist) => {
                                    const active = highlightedPlaylist === playlist.id;
                                    const added = playlist.trackIndexes.includes(
                                        CONTEXT_TRACK_INDEX,
                                    );
                                    const artSource =
                                        playlist.trackIndexes.length > 0
                                            ? tracks[playlist.trackIndexes[0]]?.src
                                            : undefined;
                                    const duration = formatPlaylistDuration(
                                        playlistDuration(playlist, tracks),
                                    );
                                    const trackTitle = contextTrack?.title ?? "track";

                                    return (
                                        <button
                                            key={playlist.id}
                                            type="button"
                                            onClick={() => togglePlaylist(playlist.id)}
                                            onPointerEnter={() =>
                                                setHighlightedPlaylist(playlist.id)
                                            }
                                            onFocus={() => setHighlightedPlaylist(playlist.id)}
                                            aria-label={`${
                                                added ? "Remove" : "Add"
                                            } ${trackTitle} ${added ? "from" : "to"} ${playlist.name}`}
                                            className={cn(
                                                ROW_BASE,
                                                ROW_HEIGHT,
                                                "@min-[380px]:gap-1.5 @min-[380px]:px-1.5 @min-[520px]:gap-2 @min-[520px]:px-2",
                                                active
                                                    ? ROW_ACTIVE
                                                    : "text-neutral-700 dark:text-neutral-200",
                                            )}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    "inline-flex size-[18px] shrink-0 items-center justify-center overflow-hidden rounded-[5px] transition-transform duration-200 ease-out group-hover:scale-110 group-focus-visible:scale-110 @min-[520px]:size-6 @min-[520px]:rounded-[7px]",
                                                    !artSource && playlist.fallbackArt,
                                                    AVATAR_SHADOW,
                                                )}
                                            >
                                                {artSource ? (
                                                    <img
                                                        src={artSource}
                                                        alt=""
                                                        width={100}
                                                        height={100}
                                                        draggable={false}
                                                        className="h-full w-full select-none object-cover"
                                                    />
                                                ) : (
                                                    playlist.flower && (
                                                        <Flower2
                                                            strokeWidth={2}
                                                            className="size-3 text-white/95 @min-[520px]:size-3.5"
                                                        />
                                                    )
                                                )}
                                            </span>

                                            <span className="min-w-0 flex-1 truncate">
                                                {playlist.name}
                                            </span>

                                            {added && (
                                                <motion.span
                                                    key="added"
                                                    initial={{ scale: 0.4, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    transition={{
                                                        type: "spring",
                                                        stiffness: 560,
                                                        damping: 18,
                                                        mass: 0.6,
                                                    }}
                                                    className="inline-flex shrink-0 items-center justify-center"
                                                >
                                                    <Check
                                                        aria-hidden="true"
                                                        strokeWidth={2.5}
                                                        className="size-3 @min-[520px]:size-3.5"
                                                    />
                                                </motion.span>
                                            )}

                                            <span className="shrink-0 text-[10px] font-medium tabular-nums text-neutral-400 dark:text-neutral-500 @min-[520px]:text-[11px]">
                                                {duration || (isLoadingTracks ? "…" : "")}
                                            </span>
                                        </button>
                                    );
                                })}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <span role="status" aria-live="polite" className="sr-only">
                        {status}
                    </span>
                </div>
            </div>
        </MotionConfig>
    );
}
