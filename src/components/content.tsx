'use client';

import {
    AVATAR_SHADOW,
    AVATAR_SHADOW_OPEN,
    POPUP_SHADOW,
    POPUP_SHADOW_HOVER,
} from "@/lib/shadows";
import { cn } from "@/lib/utils";
import { ArrowUpRight, LinkIcon, X } from "lucide-react";
import { MotionConfig, motion, type Variants } from "motion/react";
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type KeyboardEvent,
    type MouseEvent,
} from "react";
import { FaGithub } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

type Profile = {
    title: string;
    description: string;
    src: string;
    coverSrc: string;
    bio: string;
    ctaText: string;
    stats: { value: string; label: string }[];
    portfolioLabel: string;
    portfolioUrl: string;
};

const profile: Profile = {
    title: "rishav raj",
    description: "@rishavvrajj",
    src: "/rishav-profile.png",
    coverSrc: "/rishav-background.png",
    bio: "I study the layout, typography, spacing, and interactions, then recreate them with React, Next.js, and CSS.",
    ctaText: "Visit X",
    stats: [
        { value: "583", label: "following" },
        { value: "43.7k", label: "followers" },
    ],
    portfolioLabel: "Portfolio.rishavvrajj.dev",
    portfolioUrl: "https://pacet.com",
};

const LAYOUT_SPRING = {
    type: "spring",
    stiffness: 600,
    damping: 46,
    mass: 0.9,
} as const;

const SOFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const staggerContainer: Variants = {
    hidden: {},
    show: {
        transition: { delayChildren: 0.1, staggerChildren: 0.045 },
    },
};

const fadeUpItem: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.36, ease: SOFT_EASE },
    },
};

const DIALOG_TITLE_ID = "profile-card-title";

export default function Content() {
    const [isOpen, setIsOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const restoreFocusRef = useRef(false);

    const openCard = useCallback(() => {
        restoreFocusRef.current = false;
        setIsOpen(true);
    }, []);

    const closeCard = useCallback(() => {
        restoreFocusRef.current = true;
        setIsOpen(false);
    }, []);

    const restoreTriggerFocus = useCallback(() => {
        if (!restoreFocusRef.current) return;
        restoreFocusRef.current = false;
        triggerRef.current?.focus({ preventScroll: true });
    }, []);

    const handleLayoutComplete = useCallback(() => {
        if (!isOpen) restoreTriggerFocus();
    }, [isOpen, restoreTriggerFocus]);

    useEffect(() => {
        if (!isOpen) return;

        const { body, documentElement } = document;
        const previousOverflow = body.style.overflow;
        const previousPaddingRight = body.style.paddingRight;
        const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

        body.style.overflow = "hidden";
        if (scrollbarWidth > 0) {
            body.style.paddingRight = `${scrollbarWidth}px`;
        }

        const handleKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            closeCard();
        };

        document.addEventListener("keydown", handleKeyDown);
        const focusFrame = requestAnimationFrame(() => {
            closeButtonRef.current?.focus({ preventScroll: true });
        });

        return () => {
            cancelAnimationFrame(focusFrame);
            document.removeEventListener("keydown", handleKeyDown);
            body.style.overflow = previousOverflow;
            body.style.paddingRight = previousPaddingRight;
        };
    }, [isOpen, closeCard]);

    useEffect(() => {
        if (isOpen || !restoreFocusRef.current) return;

        const timer = window.setTimeout(restoreTriggerFocus, 700);
        return () => window.clearTimeout(timer);
    }, [isOpen, restoreTriggerFocus]);

    const handleDialogKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (event.key !== "Tab") return;

        const container = event.currentTarget;
        const focusable = Array.from(
            container.querySelectorAll<HTMLElement>(
                'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
            ),
        );

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
            if (active === first || !container.contains(active)) {
                event.preventDefault();
                last.focus();
            }
        } else if (active === last) {
            event.preventDefault();
            first.focus();
        }
    };

    const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
        if (isOpen && event.target === event.currentTarget) {
            closeCard();
        }
    };

    return (
        <MotionConfig reducedMotion="user">
            <div
                onClick={handleBackdropClick}
                className={cn(
                    "fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-6",
                    isOpen ? "pointer-events-auto" : "pointer-events-none",
                )}
            >
                <motion.div
                    layout
                    transition={LAYOUT_SPRING}
                    onLayoutAnimationComplete={handleLayoutComplete}
                    role={isOpen ? "dialog" : undefined}
                    aria-modal={isOpen ? true : undefined}
                    aria-labelledby={isOpen ? DIALOG_TITLE_ID : undefined}
                    onKeyDown={isOpen ? handleDialogKeyDown : undefined}
                    className={cn(
                        "group pointer-events-auto relative my-auto w-full max-w-md overflow-hidden rounded-3xl bg-neutral-900 text-neutral-100",
                        POPUP_SHADOW,
                        "transition-[background-color,box-shadow] duration-300 ease-out",
                        !isOpen && ["cursor-pointer", "hover:bg-neutral-800/80", POPUP_SHADOW_HOVER],
                    )}
                >
                    {isOpen && (
                        <motion.div
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.46, ease: SOFT_EASE, delay: 0.05 }}
                            className="pointer-events-none absolute inset-x-0 top-0 h-48 overflow-hidden sm:h-56"
                        >
                            <img
                                src={profile.coverSrc}
                                alt=""
                                draggable={false}
                                className="header-fade h-full w-full object-cover object-right"
                            />
                            <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/25 via-transparent to-transparent" />
                        </motion.div>
                    )}

                    <div className={cn("relative z-10", isOpen && "pt-48 sm:pt-56")}>
                        <div
                            className={cn(
                                "grid items-center",
                                isOpen
                                    ? "-mt-14 grid-cols-[1fr_auto] gap-x-4 px-5 sm:-mt-16 sm:px-6"
                                    : "grid-cols-[auto_1fr_auto] gap-x-4 p-4",
                            )}
                        >
                            <motion.div
                                layout
                                transition={LAYOUT_SPRING}
                                className={cn(
                                    "relative col-start-1 row-start-1 overflow-hidden rounded-2xl bg-neutral-800 transition-shadow duration-500 ease-out",
                                    isOpen
                                        ? ["z-30 size-28 sm:size-32", AVATAR_SHADOW_OPEN]
                                        : ["size-16", AVATAR_SHADOW],
                                )}
                            >
                                <img
                                    src={profile.src}
                                    alt={isOpen ? `${profile.title} profile` : ""}
                                    draggable={false}
                                    className={cn(
                                        "h-full w-full object-cover transition-transform duration-500 ease-out",
                                        !isOpen && "group-hover:scale-[1.06]",
                                    )}
                                />
                            </motion.div>

                            {!isOpen && (
                                <motion.div
                                    layout
                                    transition={LAYOUT_SPRING}
                                    className="col-start-2 row-start-1 w-fit min-w-0"
                                >
                                    <h2 className="text-2xl font-bold leading-8 tracking-tight text-white">
                                        {profile.title}
                                    </h2>
                                    <p className="text-[15px] leading-5 text-neutral-400">
                                        {profile.description}
                                    </p>
                                </motion.div>
                            )}

                            <motion.div
                                layout
                                transition={LAYOUT_SPRING}
                                className={cn(
                                    "flex h-9 items-center gap-1",
                                    isOpen
                                        ? "col-start-2 row-start-1 justify-self-end self-end"
                                        : "col-start-3 row-start-1 justify-self-end",
                                )}
                            >
                                {isOpen ? (
                                    <>
                                        <a
                                            href="https://x.com/rishavvrajj"
                                            target="_blank"
                                            rel="noreferrer"
                                            aria-label="Rishav on X"
                                            className="inline-flex size-9 items-center justify-center rounded-full text-neutral-300 transition-[color,background-color,transform] duration-200 hover:scale-105 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                                        >
                                            <FaXTwitter size={19} aria-hidden="true" />
                                        </a>
                                        <a
                                            href="https://github.com/rishavvrajj"
                                            target="_blank"
                                            rel="noreferrer"
                                            aria-label="Rishav on GitHub"
                                            className="inline-flex size-9 items-center justify-center rounded-full text-neutral-300 transition-[color,background-color,transform] duration-200 hover:scale-105 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                                        >
                                            <FaGithub size={19} aria-hidden="true" />
                                        </a>
                                    </>
                                ) : (
                                    <span className="inline-flex h-9 items-center gap-1 px-2 text-sm font-medium text-neutral-400 transition-colors duration-300 group-hover:text-neutral-100">
                                        {profile.ctaText}
                                        <ArrowUpRight
                                            size={16}
                                            strokeWidth={2}
                                            aria-hidden="true"
                                            className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                        />
                                    </span>
                                )}
                            </motion.div>
                        </div>

                        {isOpen && (
                            <motion.div
                                initial="hidden"
                                animate="show"
                                variants={staggerContainer}
                                className="px-5 pb-6 sm:px-6"
                            >
                                <motion.div
                                    variants={fadeUpItem}
                                    className="mt-3 w-fit tracking-tight sm:mt-4"
                                >
                                    <h2
                                        id={DIALOG_TITLE_ID}
                                        className="text-2xl font-bold leading-8 tracking-tight text-white"
                                    >
                                        {profile.title}
                                    </h2>
                                    <p className="text-[15px] leading-5 text-neutral-400">
                                        {profile.description}
                                    </p>
                                </motion.div>

                                <motion.p
                                    variants={fadeUpItem}
                                    className="mt-3 text-[15px] leading-6 text-neutral-300"
                                >
                                    {profile.bio}
                                </motion.p>

                                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-[15px]">
                                    {profile.stats.map((stat) => (
                                        <motion.span
                                            key={stat.label}
                                            variants={fadeUpItem}
                                            className="text-neutral-400"
                                        >
                                            <span className="font-semibold text-neutral-100">
                                                {stat.value}
                                            </span>{" "}
                                            {stat.label}
                                        </motion.span>
                                    ))}
                                </div>

                                <motion.div variants={fadeUpItem} className="mt-3">
                                    <a
                                        href={profile.portfolioUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group/link inline-flex items-center gap-1.5 rounded-md text-[15px] font-medium text-blue-400 transition-colors duration-200 hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900"
                                    >
                                        <LinkIcon size={13} aria-hidden="true" />
                                        {profile.portfolioLabel}
                                        <ArrowUpRight
                                            size={14}
                                            aria-hidden="true"
                                            className="transition-transform duration-300 ease-out group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                                        />
                                    </a>
                                </motion.div>
                            </motion.div>
                        )}
                    </div>

                    {isOpen ? (
                        <motion.button
                            ref={closeButtonRef}
                            type="button"
                            onClick={closeCard}
                            aria-label="Close profile card"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                                transition: {
                                    delay: 0.14,
                                    type: "spring",
                                    stiffness: 700,
                                    damping: 53,
                                    mass: 1,
                                },
                            }}
                            whileHover={{ scale: 1.06 }}
                            whileTap={{ scale: 0.94 }}
                            className="absolute right-4 top-4 z-30 inline-flex size-10 items-center justify-center rounded-full bg-neutral-900 text-neutral-100 shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_4px_10px_-4px_rgba(0,0,0,0.45)] transition-shadow duration-200 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.24),0_6px_14px_-4px_rgba(0,0,0,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900"
                        >
                            <X size={18} strokeWidth={2.25} aria-hidden="true" />
                        </motion.button>
                    ) : (
                        <button
                            ref={triggerRef}
                            type="button"
                            onClick={openCard}
                            aria-haspopup="dialog"
                            aria-expanded={false}
                            aria-label={`Open ${profile.title} profile`}
                            className="absolute inset-0 z-20 cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
                        />
                    )}
                </motion.div>
            </div>
        </MotionConfig>
    );
}
