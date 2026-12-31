'use client'

import { AVATAR_SHADOW, POPUP_SHADOW, POPUP_SHADOW_HOVER } from "@/lib/shadows";
import { LAYOUT_SPRING } from "@/lib/motion";
import {
    CARD_CLOSED_HOVER,
    CARD_RADIUS_CLOSED,
    CARD_RADIUS_OPEN,
    CARD_SURFACE,
    CARD_TRANSITION,
} from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { MusicIcon, Pause, Play, Repeat, Shuffle, SkipBack, SkipForward, X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCallback, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useTrackPlayer } from "./use-track-player";

const SKIP_BUTTON_CLASS =
    "inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors duration-200 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 disabled:pointer-events-none disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white dark:focus-visible:ring-white/70";

const SPOTIFY_GREEN = "text-[#1DB954] hover:text-[#1DB954]";
const INACTIVE_CONTROL = "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white";

function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
}

type AnimatedIconProps = {
    active: boolean;
    activeKey: string;
    activeIcon: ReactNode;
    inactiveKey: string;
    inactiveIcon: ReactNode;
    containerClassName: string;
    duration: number;
    rotate?: number;
};

function AnimatedIcon({
    active,
    activeKey,
    activeIcon,
    inactiveKey,
    inactiveIcon,
    containerClassName,
    duration,
    rotate = 0,
}: AnimatedIconProps) {
    const idleScale = rotate ? 0.5 : 0.4;
    const rotation = (angle: number) => (rotate ? { rotate: angle } : {});

    return (
        <span className={cn("relative flex items-center justify-center", containerClassName)}>
            <AnimatePresence initial={false}>
                {active ? (
                    <motion.span
                        key={activeKey}
                        initial={{ opacity: 0, scale: idleScale, ...rotation(-rotate) }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        exit={{ opacity: 0, scale: idleScale, ...rotation(rotate) }}
                        transition={{ duration, ease: "easeOut" }}
                        className="absolute inset-0 flex items-center justify-center"
                    >
                        {activeIcon}
                    </motion.span>
                ) : (
                    <motion.span
                        key={inactiveKey}
                        initial={{ opacity: 0, scale: idleScale, ...rotation(rotate) }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        exit={{ opacity: 0, scale: idleScale, ...rotation(-rotate) }}
                        transition={{ duration, ease: "easeOut" }}
                        className="absolute inset-0 flex items-center justify-center"
                    >
                        {inactiveIcon}
                    </motion.span>
                )}
            </AnimatePresence>
        </span>
    );
}

function SeekBar({
    progress,
    duration,
    hasTrack,
    onSeek,
    onSeekPreview,
}: {
    progress: number;
    duration: number;
    hasTrack: boolean;
    onSeek: (value: number) => void;
    onSeekPreview: (value: number) => void;
}) {
    const isDraggingRef = useRef(false);
    const appliedRef = useRef(false);

    return (
        <div className="flex flex-col gap-2">
            <div className="relative flex h-5 w-full items-center">
                <div
                    aria-hidden="true"
                    className="relative h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10"
                >
                    <div
                        className="absolute inset-y-0 left-0 rounded-full bg-neutral-950 dark:bg-white"
                        style={{ width: `${(progress / duration) * 100}%` }}
                    />
                </div>
                <input
                    type="range"
                    min={0}
                    max={duration}
                    step={1}
                    value={progress}
                    disabled={!hasTrack}
                    onPointerDown={() => {
                        if (!hasTrack) return;
                        isDraggingRef.current = true;
                        appliedRef.current = false;
                    }}
                    onInput={(event) => {
                        if (!hasTrack) return;
                        const value = Number((event.target as HTMLInputElement).value);
                        if (isDraggingRef.current) {
                            // While dragging, only move the UI.
                            onSeekPreview(value);
                        } else {
                            // Keyboard interaction: apply immediately.
                            appliedRef.current = true;
                            onSeek(value);
                        }
                    }}
                    onChange={(event) => {
                        if (!hasTrack || isDraggingRef.current || appliedRef.current) return;
                        appliedRef.current = true;
                        onSeek(Number(event.target.value));
                    }}
                    onPointerUp={(event) => {
                        if (!hasTrack || !isDraggingRef.current) return;
                        isDraggingRef.current = false;
                        if (!appliedRef.current) {
                            appliedRef.current = true;
                            onSeek(Number(event.currentTarget.value));
                        }
                    }}
                    onPointerCancel={(event) => {
                        isDraggingRef.current = false;
                        if (!appliedRef.current) {
                            appliedRef.current = true;
                            onSeek(Number(event.currentTarget.value));
                        }
                    }}
                    aria-label="Seek"
                    aria-valuetext={`${formatTime(progress)} of ${formatTime(duration)}`}
                    className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:-mt-[3px] [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-neutral-950 dark:[&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.25)] [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-200 [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-neutral-950 dark:[&::-moz-range-thumb]:bg-white"
                />
            </div>
            <div className="flex items-center justify-between text-xs font-medium tabular-nums text-neutral-500 dark:text-neutral-400">
                <span>{formatTime(progress)}</span>
                <span>{formatTime(duration)}</span>
            </div>
        </div>
    );
}

type ControlButtonProps = {
    label: string;
    onClick: () => void;
    disabled?: boolean;
    pressed?: boolean;
    active?: boolean;
    indicator?: boolean;
    children: ReactNode;
};

function ControlButton({
    label,
    onClick,
    disabled,
    pressed,
    active = false,
    indicator = false,
    children,
}: ControlButtonProps) {
    return (
        <motion.button
            type="button"
            onClick={onClick}
            aria-label={label}
            aria-pressed={pressed}
            disabled={disabled}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            className={cn(
                SKIP_BUTTON_CLASS,
                indicator && "relative",
                active ? SPOTIFY_GREEN : INACTIVE_CONTROL,
            )}
        >
            {children}
            {indicator && (
                <span
                    aria-hidden="true"
                    className={cn(
                        "absolute bottom-0.5 size-1 rounded-full bg-[#1DB954] transition-opacity duration-200",
                        active ? "opacity-100" : "opacity-0",
                    )}
                />
            )}
        </motion.button>
    );
}

export function MusicPlayer({
    defaultOpen = false,
    initialTrackIndex = 0,
    initialProgress = 0,
}: {
    defaultOpen?: boolean;
    initialTrackIndex?: number;
    initialProgress?: number;
} = {}) {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const {
        audioRef,
        currentTrack,
        currentDuration,
        progress,
        isLoadingTracks,
        isPlaying,
        shuffleOn,
        repeatOn,
        hasTracks,
        onSeek,
        onSeekPreview,
        goToPrevious,
        goToNext,
        togglePlay,
        toggleShuffle,
        toggleRepeat,
        stop,
    } = useTrackPlayer({ initialIndex: initialTrackIndex, initialProgress });

    const openCard = useCallback(() => setIsOpen(true), []);
    const closeCard = useCallback(() => {
        setIsOpen(false);
        stop();
    }, [stop]);

    const handlePillKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (isOpen) return;
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        openCard();
    };

    const handleCloseKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (!isOpen) return;
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        event.stopPropagation();
        closeCard();
    };

    const pillLabel = currentTrack
        ? `Play ${currentTrack.title} by ${currentTrack.artist}`
        : isLoadingTracks
          ? "Loading music"
          : "No tracks available";

    return (
        <MotionConfig reducedMotion="user">
            <div className="@container flex h-full w-full items-center justify-center px-2 sm:px-4">
                <audio ref={audioRef} preload="metadata" />
                <motion.div
                    layout
                    transition={LAYOUT_SPRING}
                    whileTap={isOpen ? undefined : { scale: 0.985 }}
                    onClick={isOpen ? closeCard : openCard}
                    role={isOpen ? undefined : "button"}
                    tabIndex={isOpen ? undefined : 0}
                    aria-label={isOpen ? undefined : pillLabel}
                    aria-haspopup={isOpen ? undefined : "dialog"}
                    aria-expanded={isOpen ? undefined : false}
                    onKeyDown={handlePillKeyDown}
                    className={cn(
                        "group relative flex w-full max-w-sm cursor-pointer flex-col overflow-hidden text-left",
                        CARD_SURFACE,
                        POPUP_SHADOW,
                        CARD_TRANSITION,
                        isOpen
                            ? [CARD_RADIUS_OPEN, "gap-5 p-5 @max-[340px]:gap-4 @max-[340px]:p-4"]
                            : [
                                  CARD_RADIUS_CLOSED,
                                  "p-4",
                                  CARD_CLOSED_HOVER,
                                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-50 dark:focus-visible:ring-white/70 dark:focus-visible:ring-offset-neutral-950",
                                  POPUP_SHADOW_HOVER,
                              ],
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
                                "relative size-16 shrink-0 overflow-hidden bg-neutral-100 transition-[border-radius] duration-300 ease-out dark:bg-neutral-800",
                                isOpen ? "rounded-2xl" : "rounded-[2rem]",
                                AVATAR_SHADOW,
                            )}
                        >
                            {currentTrack?.src ? (
                                <img
                                    src={currentTrack.src}
                                    alt=""
                                    width={100}
                                    height={100}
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
                            <span className="truncate text-xl font-bold leading-7 tracking-tight text-neutral-950 dark:text-white">
                                {currentTrack?.title ?? (isLoadingTracks ? "Loading…" : "No tracks available")}
                            </span>
                            <span className="truncate text-[15px] leading-5 text-neutral-500 dark:text-neutral-400">
                                {currentTrack?.artist ?? (isLoadingTracks ? "Fetching tracks" : "")}
                            </span>
                        </motion.span>

                        <motion.div
                            layout
                            transition={LAYOUT_SPRING}
                            role={isOpen ? "button" : undefined}
                            tabIndex={isOpen ? 0 : -1}
                            aria-label={isOpen ? "Close music player" : undefined}
                            onClick={(event) => {
                                if (!isOpen) return;
                                event.stopPropagation();
                                closeCard();
                            }}
                            onKeyDown={handleCloseKeyDown}
                            whileHover={isOpen ? { scale: 1.06 } : undefined}
                            whileTap={isOpen ? { scale: 0.94 } : undefined}
                            className={cn(
                                "ml-auto inline-flex shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors duration-200 hover:bg-neutral-200 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:bg-white/[0.06] dark:text-neutral-300 dark:hover:bg-white/[0.1] dark:hover:text-white dark:focus-visible:ring-white/70",
                                POPUP_SHADOW,
                                isOpen
                                    ? "size-8 cursor-pointer self-start"
                                    : "pointer-events-none size-11 self-center group-hover:bg-neutral-200 group-hover:text-neutral-950 dark:group-hover:bg-white/[0.1] dark:group-hover:text-white",
                            )}
                        >
                            <AnimatedIcon
                                active={isOpen}
                                activeKey="close"
                                activeIcon={<X size={16} strokeWidth={2.25} aria-hidden="true" />}
                                inactiveKey="music"
                                inactiveIcon={<MusicIcon size={18} strokeWidth={2} aria-hidden="true" />}
                                containerClassName="size-[18px]"
                                duration={0.18}
                                rotate={45}
                            />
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
                                <SeekBar
                                    progress={progress}
                                    duration={currentDuration}
                                    hasTrack={Boolean(currentTrack)}
                                    onSeek={onSeek}
                                    onSeekPreview={onSeekPreview}
                                />

                                <div className="flex items-center justify-center gap-5 @max-[340px]:gap-2">
                                    <ControlButton
                                        label="Shuffle"
                                        onClick={toggleShuffle}
                                        pressed={shuffleOn}
                                        active={shuffleOn}
                                        indicator
                                    >
                                        <Shuffle size={18} strokeWidth={2} aria-hidden="true" />
                                    </ControlButton>
                                    <ControlButton
                                        label="Previous track"
                                        onClick={goToPrevious}
                                        disabled={!hasTracks}
                                    >
                                        <SkipBack size={20} strokeWidth={2} aria-hidden="true" />
                                    </ControlButton>
                                    <motion.button
                                        type="button"
                                        onClick={togglePlay}
                                        aria-label={isPlaying ? "Pause" : "Play"}
                                        disabled={!currentTrack?.audioUrl}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full bg-neutral-950 text-white transition-colors duration-200 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-50 disabled:cursor-default disabled:opacity-50 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-100 dark:focus-visible:ring-white/70 dark:focus-visible:ring-offset-neutral-900"
                                    >
                                        <AnimatedIcon
                                            active={isPlaying}
                                            activeKey="pause"
                                            activeIcon={
                                                <Pause
                                                    size={20}
                                                    strokeWidth={2}
                                                    fill="currentColor"
                                                    aria-hidden="true"
                                                />
                                            }
                                            inactiveKey="play"
                                            inactiveIcon={
                                                <Play
                                                    size={20}
                                                    strokeWidth={2}
                                                    fill="currentColor"
                                                    aria-hidden="true"
                                                    className="translate-x-[1px]"
                                                />
                                            }
                                            containerClassName="size-5"
                                            duration={0.16}
                                        />
                                    </motion.button>
                                    <ControlButton
                                        label="Next track"
                                        onClick={goToNext}
                                        disabled={!hasTracks}
                                    >
                                        <SkipForward size={20} strokeWidth={2} aria-hidden="true" />
                                    </ControlButton>
                                    <ControlButton
                                        label="Repeat"
                                        onClick={toggleRepeat}
                                        pressed={repeatOn}
                                        active={repeatOn}
                                    >
                                        <Repeat size={18} strokeWidth={2} aria-hidden="true" />
                                    </ControlButton>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </MotionConfig>
    );
}
