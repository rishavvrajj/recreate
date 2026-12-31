'use client';

import { LAYOUT_SPRING } from "@/lib/motion";
import { AVATAR_SHADOW, POPUP_SHADOW, POPUP_SHADOW_HOVER } from "@/lib/shadows";
import { CARD_SURFACE } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import {
    BadgeDollarSign,
    Heart,
    MessageSquareText,
    MessagesSquare,
    Phone,
    Star,
    Video,
    type LucideIcon,
} from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { useCallback, useState } from "react";
import { RiVerifiedBadgeFill } from "react-icons/ri";

type ActionId = "video" | "phone" | "message" | "chat" | "tip";

type Action = {
    id: ActionId;
    label: string;
    Icon: LucideIcon;
};

const PROFILE = {
    name: "Rishav Raj",
    role: "Co-Founder Maple & Co.",
    avatar: "/rishav-profile.png",
    rating: "5",
    reviews: "(35)",
};

const X_URL = "https://x.com/rishavvrajj";

const ACTIONS: Action[] = [
    { id: "video", label: "Video call", Icon: Video },
    { id: "phone", label: "Phone call", Icon: Phone },
    { id: "message", label: "Message", Icon: MessageSquareText },
    { id: "chat", label: "Chat", Icon: MessagesSquare },
    { id: "tip", label: "Send tip", Icon: BadgeDollarSign },
];

// Press feedback is a short tween so the active pill lands cleanly before the
// hover state settles, while the active highlight itself glides on the layout spring.
const PRESS_TRANSITION = { duration: 0.18, ease: "easeOut" } as const;

// Borderless controls: fills only, no hairlines or outlines.
const INACTIVE_ACTION =
    "bg-neutral-100 text-neutral-500 hover:bg-neutral-200/80 hover:text-neutral-900 dark:bg-white/[0.05] dark:text-neutral-400 dark:hover:bg-white/[0.09] dark:hover:text-neutral-100";

// Flat Twitter blue with a soft top highlight; no colored outer glow.
const ACTIVE_ACTION =
    "bg-gradient-to-b from-[#39B0F4] to-[#1DA1F2] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]";

// Denser popup lift for the controls so hovered and active buttons sit clearly
// above the card surface.
const DENSE_POPUP_SHADOW =
    "shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_4px_8px_-2px_rgba(0,0,0,0.14),0_12px_22px_-6px_rgba(0,0,0,0.24),0_22px_38px_-12px_rgba(0,0,0,0.3)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.12),inset_0_1px_0_rgba(255,255,255,0.1),0_4px_10px_-2px_rgba(0,0,0,0.55),0_14px_26px_-8px_rgba(0,0,0,0.65)]";

const DENSE_POPUP_SHADOW_HOVER =
    "hover:shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_4px_8px_-2px_rgba(0,0,0,0.14),0_12px_22px_-6px_rgba(0,0,0,0.24),0_22px_38px_-12px_rgba(0,0,0,0.3)] dark:hover:shadow-[0_0_0_1px_rgba(255,255,255,0.12),inset_0_1px_0_rgba(255,255,255,0.1),0_4px_10px_-2px_rgba(0,0,0,0.55),0_14px_26px_-8px_rgba(0,0,0,0.65)]";

export function ContactDock() {
    const [activeAction, setActiveAction] = useState<ActionId>("video");
    const [liked, setLiked] = useState(false);
    const [status, setStatus] = useState("");

    const selectAction = useCallback((action: Action) => {
        setActiveAction(action.id);
        setStatus(`${action.label} selected`);
    }, []);

    const toggleLike = useCallback(() => {
        const next = !liked;
        setLiked(next);
        setStatus(next ? `Liked ${PROFILE.name}` : `Removed like from ${PROFILE.name}`);
    }, [liked]);

    return (
        <MotionConfig reducedMotion="user">
            <div className="@container flex h-full w-full items-center justify-center px-0.5 sm:px-2">
                <div
                    className={cn(
                        "relative w-full max-w-sm rounded-[1.75rem] p-2.5 transition-[background-color,box-shadow] duration-300 ease-out",
                        CARD_SURFACE,
                        POPUP_SHADOW,
                        POPUP_SHADOW_HOVER,
                    )}
                >
                    <div
                        className={cn(
                            "flex items-center gap-2.5 rounded-[1.35rem] bg-neutral-100/70 p-2.5 transition-shadow duration-300 ease-out @min-[300px]:gap-3 dark:bg-neutral-950/60",
                            POPUP_SHADOW_HOVER,
                        )}
                    >
                        <span
                            className={cn(
                                "relative size-12 shrink-0 overflow-hidden rounded-[1rem] bg-[#fbe7d5] @min-[300px]:size-14 @min-[300px]:rounded-[1.15rem] @min-[380px]:size-16 @min-[380px]:rounded-[1.3rem]",
                                AVATAR_SHADOW,
                            )}
                        >
                            <img
                                src={PROFILE.avatar}
                                alt=""
                                width={256}
                                height={256}
                                draggable={false}
                                className="h-full w-full select-none object-cover"
                            />
                        </span>

                        <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex min-w-0 items-center gap-1 @min-[380px]:gap-1.5">
                                <h3 className="truncate font-display text-base font-bold leading-6 tracking-[-0.02em] text-neutral-950 dark:text-white @min-[380px]:text-lg">
                                    <a
                                        href={X_URL}
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        aria-label="Rishav Raj on X"
                                        className="transition-[color] hover:text-[#1DA1F2]"
                                    >
                                        {PROFILE.name}
                                    </a>
                                </h3>
                                <RiVerifiedBadgeFill
                                    aria-hidden="true"
                                    className="size-4 shrink-0 text-[#1DA1F2] @min-[380px]:size-[17px]"
                                />
                                <span className="sr-only">Verified</span>
                            </div>

                            <p className="truncate text-xs leading-4 text-neutral-500 dark:text-neutral-400 @min-[380px]:text-[13px]">
                                {PROFILE.role}
                            </p>

                            <div className="mt-1 flex items-center gap-1.5">
                                <Star
                                    size={15}
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                    className="size-[14px] shrink-0 fill-amber-400 text-amber-400 @min-[380px]:size-[15px]"
                                />
                                <span className="text-[13px] font-semibold leading-none tabular-nums text-neutral-950 dark:text-white">
                                    {PROFILE.rating}
                                </span>
                                <span className="text-[13px] leading-none tabular-nums text-neutral-500 dark:text-neutral-400">
                                    {PROFILE.reviews}
                                </span>
                            </div>
                        </div>

                        <motion.button
                            type="button"
                            onClick={toggleLike}
                            aria-pressed={liked}
                            aria-label={liked ? `Unlike ${PROFILE.name}` : `Like ${PROFILE.name}`}
                            whileTap={{ scale: 0.88 }}
                            transition={PRESS_TRANSITION}
                            className={cn(
                                "group inline-flex size-8 shrink-0 cursor-pointer items-center justify-center self-start rounded-full transition-[background-color,color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1DA1F2] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900",
                                liked ? [DENSE_POPUP_SHADOW, DENSE_POPUP_SHADOW_HOVER] : DENSE_POPUP_SHADOW_HOVER,
                                liked
                                    ? "bg-[#1DA1F2] text-white"
                                    : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200/80 hover:text-neutral-950 dark:bg-white/[0.05] dark:text-neutral-300 dark:hover:bg-white/[0.09] dark:hover:text-white",
                            )}
                        >
                            <motion.span
                                key={liked ? "liked" : "idle"}
                                initial={{ scale: 0.45, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 560, damping: 18, mass: 0.6 }}
                                className="inline-flex"
                            >
                                <Heart
                                    aria-hidden="true"
                                    strokeWidth={2}
                                    className={cn(
                                        "size-4 transition-transform duration-200 ease-out group-hover:scale-110",
                                        liked && "fill-current",
                                    )}
                                />
                            </motion.span>
                        </motion.button>
                    </div>

                    <div
                        role="group"
                        aria-label="Quick actions"
                        className="mt-2 grid grid-cols-5 gap-1.5 @min-[300px]:gap-2"
                    >
                        {ACTIONS.map((action) => {
                            const active = activeAction === action.id;
                            const Icon = action.Icon;

                            return (
                                <motion.button
                                    key={action.id}
                                    type="button"
                                    aria-label={action.label}
                                    aria-pressed={active}
                                    onClick={() => selectAction(action)}
                                    whileTap={{ scale: 0.96 }}
                                    transition={PRESS_TRANSITION}
                                    className={cn(
                                        "group relative inline-flex aspect-square w-full cursor-pointer items-center justify-center rounded-[1rem] transition-shadow duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1DA1F2] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900 @min-[380px]:rounded-[1.15rem]",
                                        DENSE_POPUP_SHADOW_HOVER,
                                        active
                                            ? ["text-white", DENSE_POPUP_SHADOW]
                                            : INACTIVE_ACTION,
                                    )}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="contact-dock-active"
                                            transition={LAYOUT_SPRING}
                                            aria-hidden="true"
                                            className={cn(
                                                "absolute inset-0 rounded-[inherit]",
                                                ACTIVE_ACTION,
                                            )}
                                        />
                                    )}
                                    <span className="relative z-10 inline-flex transition-transform duration-200 ease-out group-hover:scale-110">
                                        <Icon
                                            aria-hidden="true"
                                            strokeWidth={2}
                                            className="size-[18px] @min-[380px]:size-[21px]"
                                        />
                                    </span>
                                </motion.button>
                            );
                        })}
                    </div>

                    <span role="status" aria-live="polite" className="sr-only">
                        {status}
                    </span>
                </div>
            </div>
        </MotionConfig>
    );
}
