'use client';

import {
    AVATAR_SHADOW,
    AVATAR_SHADOW_OPEN,
    POPUP_SHADOW,
    POPUP_SHADOW_HOVER,
} from "@/lib/shadows";
import { LAYOUT_SPRING, SOFT_EASE, staggerContainer, fadeUpItem } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useDialogControls } from "@/lib/use-dialog-controls";
import { ArrowUpRight, LinkIcon, X } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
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
    ctaText: "Follow on X",
    stats: [
        { value: "583", label: "following" },
        { value: "43.7k", label: "followers" },
    ],
    portfolioLabel: "Portfolio.rishavvrajj.dev",
    portfolioUrl: "https://pacet.com",
};

const SOCIAL_LINKS = [
    { href: "https://x.com/rishavvrajj", label: "Rishav on X", Icon: FaXTwitter },
    { href: "https://github.com/rishavvrajj", label: "Rishav on GitHub", Icon: FaGithub },
];

const SOCIAL_LINK_CLASS =
    "inline-flex size-9 items-center justify-center rounded-full text-neutral-500 transition-[color,background-color,transform] duration-200 hover:scale-105 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white dark:focus-visible:ring-white/70";

const DIALOG_TITLE_ID = "profile-card-title";

function ProfileIdentity({ titleId }: { titleId?: string }) {
    return (
        <>
            <h2
                id={titleId}
                className="text-2xl font-bold leading-8 tracking-tight text-neutral-950 dark:text-white"
            >
                {profile.title}
            </h2>
            <p className="text-[15px] leading-5 text-neutral-500 dark:text-neutral-400">
                {profile.description}
            </p>
        </>
    );
}

function SocialLinks() {
    return (
        <>
            {SOCIAL_LINKS.map(({ href, label, Icon }) => (
                <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className={SOCIAL_LINK_CLASS}
                >
                    <Icon size={19} aria-hidden="true" />
                </a>
            ))}
        </>
    );
}

export function ProfileCard() {
    const {
        isOpen,
        openCard,
        closeCard,
        handleLayoutComplete,
        handleDialogKeyDown,
        handleBackdropClick,
        triggerRef,
        closeButtonRef,
    } = useDialogControls();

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
                    whileHover={isOpen ? undefined : { scale: 1.01 }}
                    whileTap={isOpen ? undefined : { scale: 0.985 }}
                    role={isOpen ? "dialog" : undefined}
                    aria-modal={isOpen ? true : undefined}
                    aria-labelledby={isOpen ? DIALOG_TITLE_ID : undefined}
                    onKeyDown={isOpen ? handleDialogKeyDown : undefined}
                    className={cn(
                        "group pointer-events-auto relative my-auto w-full max-w-md overflow-hidden rounded-3xl bg-white text-neutral-950 dark:bg-neutral-900 dark:text-neutral-100",
                        POPUP_SHADOW,
                        "transition-[background-color,box-shadow] duration-300 ease-out",
                        !isOpen && ["cursor-pointer", "hover:bg-neutral-100 dark:hover:bg-neutral-800/80", POPUP_SHADOW_HOVER],
                    )}
                >
                    {isOpen && (
                        <motion.div
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.46, ease: SOFT_EASE, delay: 0.05 }}
                            className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden sm:h-32"
                        >
                            <img
                                src={profile.coverSrc}
                                alt=""
                                width={2056}
                                height={765}
                                draggable={false}
                                className="header-fade h-full w-full object-cover object-right"
                            />
                            <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/25 via-transparent to-transparent" />
                        </motion.div>
                    )}

                    <div className={cn("relative z-10", isOpen && "pt-28 sm:pt-32")}>
                        <div
                            className={cn(
                                "grid items-center",
                                isOpen
                                    ? "-mt-8 grid-cols-[1fr_auto] gap-x-4 px-5 sm:-mt-10 sm:px-6"
                                    : "grid-cols-[auto_1fr_auto] gap-x-4 p-4 @max-[309px]:gap-x-2",
                            )}
                        >
                            <motion.div
                                layout
                                transition={LAYOUT_SPRING}
                                className={cn(
                                    "relative col-start-1 row-start-1 overflow-hidden rounded-2xl bg-neutral-100 transition-shadow duration-500 ease-out dark:bg-neutral-800",
                                    isOpen
                                        ? ["z-30 size-20 sm:size-24", AVATAR_SHADOW_OPEN]
                                        : ["size-16", "@max-[309px]:size-12", AVATAR_SHADOW],
                                )}
                            >
                                <img
                                    src={profile.src}
                                    alt={isOpen ? `${profile.title} profile` : ""}
                                    width={256}
                                    height={256}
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
                                    <ProfileIdentity />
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
                                    <SocialLinks />
                                ) : (
                                    <span className="inline-flex h-9 items-center gap-1 px-2 text-sm font-medium text-neutral-500 transition-colors duration-300 group-hover:text-neutral-950 dark:text-neutral-400 dark:group-hover:text-neutral-100 @max-[276px]:hidden">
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
                                className="px-5 pb-5 sm:px-6"
                            >
                                <motion.div
                                    variants={fadeUpItem}
                                    className="mt-2 w-fit tracking-tight"
                                >
                                    <ProfileIdentity titleId={DIALOG_TITLE_ID} />
                                </motion.div>

                                <motion.p
                                    variants={fadeUpItem}
                                    className="mt-2 text-[15px] leading-6 text-neutral-600 dark:text-neutral-300"
                                >
                                    {profile.bio}
                                </motion.p>

                                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-[15px]">
                                    {profile.stats.map((stat) => (
                                        <motion.span
                                            key={stat.label}
                                            variants={fadeUpItem}
                                            className="text-neutral-500 dark:text-neutral-400"
                                        >
                                            <span className="font-semibold text-neutral-950 dark:text-neutral-100">
                                                {stat.value}
                                            </span>{" "}
                                            {stat.label}
                                        </motion.span>
                                    ))}
                                </div>

                                <motion.div variants={fadeUpItem} className="mt-2">
                                    <a
                                        href={profile.portfolioUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group/link inline-flex items-center gap-1.5 rounded-md text-[15px] font-medium text-blue-600 transition-colors duration-200 hover:text-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:text-blue-400 dark:hover:text-blue-300 dark:focus-visible:ring-blue-400/70 dark:focus-visible:ring-offset-neutral-900"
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
                            className="absolute right-4 top-4 z-30 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white text-neutral-950 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_10px_-4px_rgba(0,0,0,0.25)] transition-shadow duration-200 hover:shadow-[0_0_0_1px_rgba(0,0,0,0.14),0_6px_14px_-4px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-neutral-900 dark:text-neutral-100 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_4px_10px_-4px_rgba(0,0,0,0.45)] dark:hover:shadow-[0_0_0_1px_rgba(255,255,255,0.24),0_6px_14px_-4px_rgba(0,0,0,0.55)] dark:focus-visible:ring-white/80 dark:focus-visible:ring-offset-neutral-900"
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
                            className="absolute inset-0 z-20 cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-500 dark:focus-visible:ring-white/70"
                        />
                    )}
                </motion.div>
            </div>
        </MotionConfig>
    );
}
