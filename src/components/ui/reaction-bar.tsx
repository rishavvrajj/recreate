'use client';

import { LAYOUT_SPRING } from "@/lib/motion";
import { POPUP_SHADOW, POPUP_SHADOW_HOVER } from "@/lib/shadows";
import { CARD_SURFACE } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import {
    ArrowDownToLine,
    Bookmark,
    Check,
    Ellipsis,
    EyeOff,
    Flag,
    Forward,
    Link,
    type LucideIcon,
} from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    PiThumbsDown,
    PiThumbsDownDuotone,
    PiThumbsUp,
    PiThumbsUpDuotone,
} from "react-icons/pi";

type Reaction = "like" | "dislike" | null;
type MoreActionId = "copy" | "hide" | "report";
type MoreTone = "default" | "warning" | "danger";

const BASE_LIKES = 2500;
const COMPACT_LIKES = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
});

/** Rishav's website — same destination and copy as the TrackMenu Share action. */
const SITE_URL = "https://recreate-murex.vercel.app/";
const SITE_SHARE_TEXT =
    "I reverse-engineer designs I like and rebuild them to learn. Check out my website:";

const MORE_ITEMS: {
    id: MoreActionId;
    label: string;
    icon: LucideIcon;
    tone?: MoreTone;
}[] = [
    { id: "copy", label: "Copy link", icon: Link },
    { id: "hide", label: "Not interested", icon: EyeOff, tone: "warning" },
    { id: "report", label: "Report", icon: Flag, tone: "danger" },
];

const MORE_TONE_STYLES: Record<
    MoreTone,
    { text: string; activeText: string; ring: string; highlight: string }
> = {
    default: {
        text: "text-neutral-700 dark:text-neutral-200",
        activeText: "text-[#1DA1F2]",
        ring: "focus-visible:ring-[#1DA1F2]",
        highlight: "bg-[#1DA1F2]/10 dark:bg-[#1DA1F2]/15",
    },
    warning: {
        text: "text-yellow-600 dark:text-yellow-400",
        activeText: "text-yellow-600 dark:text-yellow-300",
        ring: "focus-visible:ring-yellow-500",
        highlight: "bg-yellow-400/20 dark:bg-yellow-400/15",
    },
    danger: {
        text: "text-red-500 dark:text-red-400",
        activeText: "text-red-600 dark:text-red-400",
        ring: "focus-visible:ring-red-500",
        highlight: "bg-red-500/10 dark:bg-red-500/15",
    },
};

const PRESS_TRANSITION = { duration: 0.18, ease: "easeOut" } as const;
const PILL_SPRING = { type: "spring", stiffness: 300, damping: 33, mass: 1 } as const;

const ACCENT = "text-[#1DA1F2] dark:text-[#1DA1F2]";
const ACTIVE_SOLID =
    "bg-[#1DA1F2] text-white hover:bg-[#1DA1F2] dark:bg-[#1DA1F2] dark:text-white dark:hover:bg-[#1DA1F2]";
const FOCUS_RING =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1DA1F2]";

const BAR_GAP = "gap-1.5 @min-[300px]:gap-2 @min-[360px]:gap-2";
const BAR_HEIGHT = "h-8 @min-[300px]:h-10 @min-[360px]:h-11";
const CIRCLE_SIZE = "size-8 @min-[300px]:size-10 @min-[360px]:size-11";
const ICON_SIZE = "size-4 @min-[300px]:size-5 @min-[360px]:size-[22px]";
const ICON_HOVER =
    "transition-transform duration-200 ease-out group-hover:scale-110 group-focus-visible:scale-110";

// Slightly lifted dark-neutral fill so the controls sit above the stage like
// the reference, while keeping the light card system's white surface.
const CONTROL_SURFACE = cn(CARD_SURFACE, "dark:bg-neutral-800");
const CONTROL_HOVER = "hover:bg-neutral-100 dark:hover:bg-neutral-700";
// The like/dislike group sits on a solid, slightly recessed tray so both
// buttons keep an opaque surface even when neither is hovered.
const PILL_TRAY_SURFACE = "bg-neutral-100 dark:bg-neutral-900";
const PILL_SECTION_SURFACE =
    "pointer-events-none absolute inset-0 rounded-full bg-white transition-colors duration-200 ease-out group-hover:bg-neutral-50 dark:bg-neutral-800 dark:group-hover:bg-neutral-700";

const CIRCLE_BUTTON_CLASS = cn(
    "group relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-200 ease-out",
    FOCUS_RING,
    CIRCLE_SIZE,
    CONTROL_SURFACE,
    CONTROL_HOVER,
    POPUP_SHADOW,
    POPUP_SHADOW_HOVER,
    "text-neutral-800 dark:text-neutral-100",
);

const PILL_SECTION_CLASS = cn(
    "group relative flex h-full cursor-pointer items-center rounded-full text-neutral-800 transition-colors duration-200 focus-visible:ring-inset dark:text-neutral-100",
    FOCUS_RING,
);

async function copyText(text: string) {
    try {
        if (!navigator.clipboard) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        textarea.remove();
        return copied;
    }
}

export function ReactionBar() {
    const [reaction, setReaction] = useState<Reaction>("like");
    const [hoveredPill, setHoveredPill] = useState<Reaction>(null);
    const [saved, setSaved] = useState(false);
    const [shared, setShared] = useState(false);
    const [downloaded, setDownloaded] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);
    const [activeMoreItem, setActiveMoreItem] = useState<MoreActionId | null>(null);
    const [status, setStatus] = useState("");

    const moreRef = useRef<HTMLDivElement>(null);
    const pillRef = useRef<HTMLDivElement>(null);
    const likeRef = useRef<HTMLButtonElement>(null);
    const dislikeRef = useRef<HTMLButtonElement>(null);
    const shareTimerRef = useRef<number | null>(null);
    const downloadTimerRef = useRef<number | null>(null);

    const likes = BASE_LIKES + (reaction === "like" ? 1 : 0);
    const compactLikes = COMPACT_LIKES.format(likes);
    const highlightedPill = hoveredPill ?? reaction;
    const likeActive = reaction === "like";
    const dislikeActive = reaction === "dislike";
    const likeHighlighted = highlightedPill === "like";
    const dislikeHighlighted = highlightedPill === "dislike";
    const pillSolid = highlightedPill !== null && highlightedPill === reaction;
    const activeMoreIndex = activeMoreItem
        ? MORE_ITEMS.findIndex((item) => item.id === activeMoreItem)
        : -1;
    const activeMoreTone =
        activeMoreIndex >= 0
            ? (MORE_ITEMS[activeMoreIndex].tone ?? "default")
            : "default";

    const [pillHighlight, setPillHighlight] = useState<{
        x: number;
        y: number;
        width: number;
        height: number;
        snap: boolean;
    } | null>(null);
    const previousPillRef = useRef<Reaction>(null);
    const highlightedPillRef = useRef<Reaction>(null);

    const updatePillRect = useCallback((target: Reaction, snap: boolean) => {
        if (!target) return;
        const targetEl =
            target === "like" ? likeRef.current : dislikeRef.current;
        if (!targetEl) return;
        const next = {
            x: targetEl.offsetLeft,
            y: targetEl.offsetTop,
            width: targetEl.offsetWidth,
            height: targetEl.offsetHeight,
            snap,
        };
        setPillHighlight((previous) =>
            previous &&
            previous.x === next.x &&
            previous.y === next.y &&
            previous.width === next.width &&
            previous.height === next.height &&
            previous.snap === next.snap
                ? previous
                : next,
        );
    }, []);

    useEffect(() => {
        highlightedPillRef.current = highlightedPill;
        if (!highlightedPill) {
            previousPillRef.current = null;
            return;
        }
        const snap = previousPillRef.current === null;
        previousPillRef.current = highlightedPill;
        updatePillRect(highlightedPill, snap);
    }, [highlightedPill, updatePillRect]);

    useEffect(() => {
        const pill = pillRef.current;
        if (!pill) return;
        const observer = new ResizeObserver(() => {
            const target = highlightedPillRef.current;
            if (target) updatePillRect(target, true);
        });
        observer.observe(pill);
        if (likeRef.current) observer.observe(likeRef.current);
        if (dislikeRef.current) observer.observe(dislikeRef.current);
        return () => observer.disconnect();
    }, [updatePillRect]);

    const pillTransition = pillHighlight?.snap
        ? {
              x: { duration: 0 },
              y: { duration: 0 },
              width: { duration: 0 },
              height: { duration: 0 },
              opacity: { duration: 0.18, ease: "easeOut" as const },
          }
        : {
              x: PILL_SPRING,
              y: PILL_SPRING,
              width: PILL_SPRING,
              height: PILL_SPRING,
              opacity: { duration: 0.18, ease: "easeOut" as const },
          };

    useEffect(() => {
        return () => {
            if (shareTimerRef.current !== null) {
                window.clearTimeout(shareTimerRef.current);
            }
            if (downloadTimerRef.current !== null) {
                window.clearTimeout(downloadTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (!moreOpen) return;

        const handlePointerDown = (event: PointerEvent) => {
            if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
                setMoreOpen(false);
                setActiveMoreItem(null);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMoreOpen(false);
                setActiveMoreItem(null);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [moreOpen]);

    const flashShared = useCallback(() => {
        setShared(true);
        if (shareTimerRef.current !== null) {
            window.clearTimeout(shareTimerRef.current);
        }
        shareTimerRef.current = window.setTimeout(() => {
            setShared(false);
            shareTimerRef.current = null;
        }, 1500);
    }, []);

    const toggleLike = useCallback(() => {
        if (reaction === "like") {
            setReaction(null);
            setHoveredPill(null);
            setStatus("Like removed");
        } else {
            setReaction("like");
            setStatus("Liked");
        }
    }, [reaction]);

    const toggleDislike = useCallback(() => {
        if (reaction === "dislike") {
            setReaction(null);
            setHoveredPill(null);
            setStatus("Dislike removed");
        } else {
            setReaction("dislike");
            setStatus("Disliked");
        }
    }, [reaction]);

    const toggleSaved = useCallback(() => {
        const next = !saved;
        setSaved(next);
        setStatus(next ? "Saved to bookmarks" : "Removed from bookmarks");
    }, [saved]);

    const share = useCallback(() => {
        const intent = `https://x.com/intent/tweet?text=${encodeURIComponent(SITE_SHARE_TEXT)}&url=${encodeURIComponent(SITE_URL)}`;
        window.open(intent, "_blank", "noopener,noreferrer");
        setStatus("Opening X to share");
        flashShared();
    }, [flashShared]);

    const flashDownloaded = useCallback(() => {
        setDownloaded(true);
        if (downloadTimerRef.current !== null) {
            window.clearTimeout(downloadTimerRef.current);
        }
        downloadTimerRef.current = window.setTimeout(() => {
            setDownloaded(false);
            downloadTimerRef.current = null;
        }, 1500);
    }, []);

    const download = useCallback(() => {
        setStatus("Downloaded");
        flashDownloaded();
    }, [flashDownloaded]);

    const handleMoreAction = useCallback(async (id: MoreActionId) => {
        setMoreOpen(false);
        if (id === "copy") {
            const copied = await copyText(SITE_URL);
            setStatus(copied ? "Copied website link" : "Could not copy link");
            return;
        }
        setStatus(id === "hide" ? "Marked as not interested" : "Report submitted");
    }, []);

    return (
        <MotionConfig reducedMotion="user">
            <div className="@container flex h-full w-full items-center justify-center px-2 sm:px-4">
                <div
                    role="group"
                    aria-label="Video actions"
                    className={cn("relative flex max-w-full items-center", BAR_GAP)}
                >
                    <div
                        ref={pillRef}
                        className={cn(
                            "relative flex shrink-0 items-center gap-1 rounded-full p-1.5 transition-[background-color,box-shadow] duration-300 ease-out",
                            BAR_HEIGHT,
                            PILL_TRAY_SURFACE,
                            POPUP_SHADOW,
                        )}
                        onPointerLeave={() => setHoveredPill(null)}
                    >
                        <motion.span
                            aria-hidden="true"
                            initial={false}
                            animate={{
                                x: pillHighlight?.x ?? 0,
                                y: pillHighlight?.y ?? 0,
                                width: pillHighlight?.width ?? 0,
                                height: pillHighlight?.height ?? 0,
                                opacity: highlightedPill ? 1 : 0,
                            }}
                            transition={pillTransition}
                            className={cn(
                                "pointer-events-none absolute left-0 top-0 z-[1] rounded-full transition-colors duration-200 ease-out",
                                pillSolid
                                    ? "bg-[#1DA1F2]"
                                    : "bg-[#1DA1F2]/10 dark:bg-[#1DA1F2]/15",
                            )}
                        />

                        <motion.button
                            ref={likeRef}
                            type="button"
                            onClick={toggleLike}
                            onPointerEnter={() => setHoveredPill("like")}
                            aria-pressed={reaction === "like"}
                            aria-label={reaction === "like" ? "Unlike" : "Like"}
                            className={cn(
                                PILL_SECTION_CLASS,
                                "gap-1 pl-1.5 pr-1.5 @min-[300px]:gap-1.5 @min-[300px]:pl-2 @min-[300px]:pr-2 @min-[360px]:gap-2 @min-[360px]:pl-3 @min-[360px]:pr-3",
                                likeHighlighted
                                    ? likeActive
                                        ? "text-white dark:text-white"
                                        : ACCENT
                                    : "text-neutral-950 dark:text-white",
                            )}
                        >
                            <span aria-hidden="true" className={PILL_SECTION_SURFACE} />
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "relative z-10 inline-flex shrink-0",
                                    ICON_SIZE,
                                    ICON_HOVER,
                                    "group-active:scale-95",
                                )}
                            >
                                <PiThumbsUp
                                    className={cn(
                                        "absolute inset-0 size-full transition-opacity duration-200 ease-out",
                                        likeHighlighted
                                            ? "opacity-0"
                                            : "opacity-100",
                                    )}
                                />
                                <PiThumbsUpDuotone
                                    className={cn(
                                        "absolute inset-0 size-full transition-opacity duration-200 ease-out",
                                        likeHighlighted
                                            ? "opacity-100"
                                            : "opacity-0",
                                    )}
                                />
                            </span>
                            <span
                                className="relative z-10 text-xs font-bold leading-none tabular-nums tracking-[-0.01em] transition-colors duration-200 ease-out @min-[300px]:text-sm @min-[360px]:text-base"
                            >
                                {compactLikes}
                            </span>
                        </motion.button>

                        <span
                            aria-hidden="true"
                            className="h-4 w-px shrink-0 bg-neutral-950/10 dark:bg-white/15 @min-[300px]:h-5 @min-[360px]:h-6"
                        />

                        <motion.button
                            ref={dislikeRef}
                            type="button"
                            onClick={toggleDislike}
                            onPointerEnter={() => setHoveredPill("dislike")}
                            aria-pressed={reaction === "dislike"}
                            aria-label={reaction === "dislike" ? "Remove dislike" : "Dislike"}
                            className={cn(
                                PILL_SECTION_CLASS,
                                "justify-center pl-1.5 pr-1.5 @min-[300px]:pl-2 @min-[300px]:pr-2 @min-[360px]:pl-3 @min-[360px]:pr-3",
                                dislikeHighlighted
                                    ? dislikeActive
                                        ? "text-white dark:text-white"
                                        : ACCENT
                                    : "text-neutral-950 dark:text-white",
                            )}
                        >
                            <span aria-hidden="true" className={PILL_SECTION_SURFACE} />
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "relative z-10 inline-flex shrink-0",
                                    ICON_SIZE,
                                    ICON_HOVER,
                                    "group-active:scale-95",
                                )}
                            >
                                <PiThumbsDown
                                    className={cn(
                                        "absolute inset-0 size-full transition-opacity duration-200 ease-out",
                                        dislikeHighlighted
                                            ? "opacity-0"
                                            : "opacity-100",
                                    )}
                                />
                                <PiThumbsDownDuotone
                                    className={cn(
                                        "absolute inset-0 size-full transition-opacity duration-200 ease-out",
                                        dislikeHighlighted
                                            ? "opacity-100"
                                            : "opacity-0",
                                    )}
                                />
                            </span>
                        </motion.button>
                    </div>

                    <motion.button
                        type="button"
                        onClick={share}
                        aria-label={shared ? "Shared on X" : "Share"}
                        whileTap={{ scale: 0.92 }}
                        transition={PRESS_TRANSITION}
                        className={cn(
                            CIRCLE_BUTTON_CLASS,
                            shared && ACTIVE_SOLID,
                        )}
                    >
                        <span
                            aria-hidden="true"
                            className={cn("relative inline-flex", ICON_SIZE, ICON_HOVER)}
                        >
                            <span
                                className={cn(
                                    "absolute inset-0 inline-flex transition-[opacity,scale] duration-200 ease-out",
                                    shared ? "scale-75 opacity-0" : "scale-100 opacity-100",
                                )}
                            >
                                <Forward strokeWidth={2} className="size-full" />
                            </span>
                            <span
                                className={cn(
                                    "absolute inset-0 inline-flex transition-[opacity,scale] duration-200 ease-out",
                                    shared ? "scale-100 opacity-100" : "scale-75 opacity-0",
                                )}
                            >
                                <Check strokeWidth={2.25} className="size-full" />
                            </span>
                        </span>
                    </motion.button>

                    <motion.button
                        type="button"
                        onClick={download}
                        aria-label={downloaded ? "Downloaded" : "Download"}
                        whileTap={{ scale: 0.92 }}
                        transition={PRESS_TRANSITION}
                        className={cn(
                            CIRCLE_BUTTON_CLASS,
                            downloaded && ACTIVE_SOLID,
                        )}
                    >
                        <span
                            aria-hidden="true"
                            className={cn("relative inline-flex", ICON_SIZE, ICON_HOVER)}
                        >
                            <span
                                className={cn(
                                    "absolute inset-0 inline-flex transition-[opacity,scale] duration-200 ease-out",
                                    downloaded ? "scale-75 opacity-0" : "scale-100 opacity-100",
                                )}
                            >
                                <ArrowDownToLine strokeWidth={2} className="size-full" />
                            </span>
                            <span
                                className={cn(
                                    "absolute inset-0 inline-flex transition-[opacity,scale,rotate] duration-200 ease-out",
                                    downloaded
                                        ? "rotate-0 scale-100 opacity-100"
                                        : "-rotate-45 scale-75 opacity-0",
                                )}
                            >
                                <Check strokeWidth={2.25} className="size-full" />
                            </span>
                        </span>
                    </motion.button>

                    <motion.button
                        type="button"
                        onClick={toggleSaved}
                        aria-pressed={saved}
                        aria-label={saved ? "Remove from bookmarks" : "Save"}
                        whileTap={{ scale: 0.92 }}
                        transition={PRESS_TRANSITION}
                        className={cn(
                            CIRCLE_BUTTON_CLASS,
                            saved && ACTIVE_SOLID,
                        )}
                    >
                        <span
                            aria-hidden="true"
                            className={cn("relative inline-flex", ICON_SIZE, ICON_HOVER)}
                        >
                            <Bookmark strokeWidth={2} className="size-full" />
                            <Bookmark
                                strokeWidth={2}
                                fill="currentColor"
                                className={cn(
                                    "absolute inset-0 size-full transition-opacity duration-200 ease-out",
                                    saved ? "opacity-100" : "opacity-0",
                                )}
                            />
                        </span>
                    </motion.button>

                    <div ref={moreRef} className="relative shrink-0">
                        <motion.button
                            type="button"
                            onClick={() => {
                                const nextOpen = !moreOpen;
                                setMoreOpen(nextOpen);
                                setActiveMoreItem(null);
                                setStatus(nextOpen ? "More actions opened" : "More actions closed");
                            }}
                            aria-label="More actions"
                            aria-haspopup="menu"
                            aria-expanded={moreOpen}
                            aria-controls="reaction-bar-more-menu"
                            whileTap={{ scale: 0.92 }}
                            transition={PRESS_TRANSITION}
                            className={cn(
                                CIRCLE_BUTTON_CLASS,
                                moreOpen && ACTIVE_SOLID,
                            )}
                        >
                            <Ellipsis
                                aria-hidden="true"
                                strokeWidth={2.25}
                                className={cn(ICON_SIZE, ICON_HOVER)}
                            />
                        </motion.button>

                        <AnimatePresence>
                            {moreOpen && (
                                <motion.div
                                    key="more-menu"
                                    id="reaction-bar-more-menu"
                                    role="menu"
                                    aria-label="More actions"
                                    initial={{ opacity: 0, scale: 0.96, y: -4 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.96, y: -4 }}
                                    transition={{ duration: 0.16, ease: "easeOut" }}
                                    className={cn(
                                        "absolute right-0 top-[calc(100%+0.5rem)] z-20 w-44 origin-top-right rounded-[1.1rem] p-1.5",
                                        CARD_SURFACE,
                                        POPUP_SHADOW,
                                    )}
                                    onPointerLeave={() => setActiveMoreItem(null)}
                                >
                                    <motion.span
                                        aria-hidden="true"
                                        initial={false}
                                        animate={{
                                            y: activeMoreIndex >= 0 ? activeMoreIndex * 32 : 0,
                                            opacity: activeMoreIndex >= 0 ? 1 : 0,
                                        }}
                                        transition={{
                                            y: LAYOUT_SPRING,
                                            opacity: { duration: 0.12, ease: "easeOut" },
                                        }}
                                        className={cn(
                                            "pointer-events-none absolute left-1.5 right-1.5 top-1.5 h-8 rounded-[0.65rem] transition-colors duration-150",
                                            MORE_TONE_STYLES[activeMoreTone].highlight,
                                        )}
                                    />

                                    {MORE_ITEMS.map((item) => {
                                        const Icon = item.icon;
                                        const tone = MORE_TONE_STYLES[item.tone ?? "default"];
                                        const active = activeMoreItem === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                role="menuitem"
                                                onPointerEnter={() => setActiveMoreItem(item.id)}
                                                onFocus={() => setActiveMoreItem(item.id)}
                                                onClick={() => void handleMoreAction(item.id)}
                                                className={cn(
                                                    "group relative flex h-8 w-full cursor-pointer items-center gap-2 rounded-[0.65rem] px-2.5 text-left text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2",
                                                    tone.ring,
                                                    active ? tone.activeText : tone.text,
                                                )}
                                            >
                                                <Icon
                                                    aria-hidden="true"
                                                    strokeWidth={2}
                                                    className="relative z-10 size-4 shrink-0 transition-transform duration-200 ease-out group-hover:scale-110 group-focus-visible:scale-110"
                                                />
                                                <span className="relative z-10 min-w-0 flex-1 truncate">
                                                    {item.label}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <span role="status" aria-live="polite" className="sr-only">
                        {status}
                    </span>
                </div>
            </div>
        </MotionConfig>
    );
}
