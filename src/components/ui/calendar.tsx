'use client';

import { LAYOUT_SPRING } from "@/lib/motion";
import { AVATAR_SHADOW, POPUP_SHADOW, POPUP_SHADOW_HOVER } from "@/lib/shadows";
import {
    CARD_CLOSED_HOVER,
    CARD_RADIUS_CLOSED,
    CARD_RADIUS_OPEN,
    CARD_SURFACE,
    CARD_TRANSITION,
} from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    X,
} from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type RefObject,
} from "react";

const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect;

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const CELL_COUNT = 42;
const GRID_COLUMNS = "grid grid-cols-7 gap-1 sm:gap-3.5";

// Hover/press feedback uses a short tween rather than the layout spring so
// icons and buttons settle smoothly without overshoot or jitter.
const HOVER_TRANSITION = { duration: 0.18, ease: "easeOut" } as const;

type Season = "winter" | "spring" | "summer" | "autumn";

const SEASON_LABEL: Record<Season, string> = {
    winter: "Winter",
    spring: "Spring",
    summer: "Summer",
    autumn: "Autumn",
};

const SEASON_ICON_SRC: Record<Season, string> = {
    winter: "/seasons/winter.webp",
    spring: "/seasons/spring.webp",
    summer: "/seasons/summer.webp",
    autumn: "/seasons/autumn.webp",
};

// Tones sampled from each season illustration so the selected-date circle
// feels part of the seasonal icon set.
const SEASON_HIGHLIGHT: Record<Season, string> = {
    winter: "bg-[#4499dc]",
    spring: "bg-[#79b38a]",
    summer: "bg-[#f89f58]",
    autumn: "bg-[#cd7e45]",
};

// Extra-lifted popup shadow for the selected date so it floats above the grid.
const HIGHLIGHT_SHADOW =
    "shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_2px_4px_rgba(0,0,0,0.08),0_10px_20px_-6px_rgba(0,0,0,0.24),0_20px_36px_-14px_rgba(0,0,0,0.3)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.12),inset_0_1px_0_rgba(255,255,255,0.12),0_10px_22px_-8px_rgba(0,0,0,0.65),0_20px_36px_-14px_rgba(0,0,0,0.55)]";

function getSeason(date: Date): Season {
    const month = date.getMonth();
    if (month === 11 || month <= 1) return "winter";
    if (month <= 4) return "spring";
    if (month <= 7) return "summer";
    return "autumn";
}

const CARD_SEASON_GAP =
    "gap-1 @min-[290px]:gap-1.5 @min-[320px]:gap-2 @min-[350px]:gap-3";
const PANEL_SEASON_GAP =
    "gap-1 @min-[290px]:gap-1.5 @min-[350px]:gap-3";

// Center the header's outer 32px buttons over the first/last calendar columns.
const PANEL_ICON_CENTER_LEFT =
    "ml-[3.1429px] max-sm:@min-[290px]:ml-[calc((min(100cqw,384px)-56px)/14-16px)] @max-[289px]:ml-0";
const PANEL_ICON_CENTER_RIGHT =
    "mr-[3.1429px] max-sm:@min-[290px]:mr-[calc((min(100cqw,384px)-56px)/14-16px)] @max-[289px]:mr-0";

function SeasonBadge({
    date,
    open = false,
    interactive = false,
}: {
    date: Date;
    open?: boolean;
    interactive?: boolean;
}) {
    const season = getSeason(date);

    return (
        <span
            aria-hidden="true"
            className={cn(
                "relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-neutral-100 transition-[border-radius] duration-300 ease-out dark:bg-neutral-800",
                open
                    ? "size-8 rounded-2xl"
                    : "size-8 rounded-full @min-[290px]:size-12 @min-[320px]:size-14 @min-[350px]:size-16",
                AVATAR_SHADOW,
            )}
        >
            <img
                src={SEASON_ICON_SRC[season]}
                alt=""
                width={256}
                height={256}
                draggable={false}
                data-season={season}
                className={cn(
                    "h-full w-full select-none object-cover",
                    interactive &&
                        "transition-transform duration-500 ease-out group-hover:scale-[1.06]",
                )}
            />
        </span>
    );
}

const MONTH_FORMAT = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
});

const DAY_FORMAT = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
});

const CARD_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
});

const FIXED_OCCASIONS: Record<string, string> = {
    "1-1": "New Year's Day",
    "2-14": "Valentine's Day",
    "3-8": "International Women's Day",
    "3-20": "International Day of Happiness",
    "4-22": "Earth Day",
    "5-1": "Labour Day",
    "6-5": "World Environment Day",
    "6-21": "International Yoga Day",
    "8-15": "Independence Day",
    "9-5": "Teachers' Day",
    "10-2": "Gandhi Jayanti",
    "10-31": "Halloween",
    "11-14": "Children's Day",
    "12-25": "Christmas Day",
    "12-31": "New Year's Eve",
};

function getOccasion(date: Date) {
    const fixed = FIXED_OCCASIONS[`${date.getMonth() + 1}-${date.getDate()}`];
    if (fixed) return fixed;

    const month = date.getMonth();
    const weekday = date.getDay();
    const dayOfMonth = date.getDate();

    if (month === 4 && weekday === 0 && dayOfMonth >= 8 && dayOfMonth <= 14) {
        return "Mother's Day";
    }
    if (month === 5 && weekday === 0 && dayOfMonth >= 15 && dayOfMonth <= 21) {
        return "Father's Day";
    }

    return SEASON_LABEL[getSeason(date)];
}

function startOfMonth(date: Date) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
}

function isSameDay(a: Date, b: Date) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

function dateKey(date: Date) {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** Local midnight at the start of the day after `date`. */
function nextMidnight(date: Date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
}

function buildDays(viewDate: Date) {
    const first = startOfMonth(viewDate);
    const mondayOffset = (first.getDay() + 6) % 7;

    return Array.from({ length: CELL_COUNT }, (_, index) => {
        const date = new Date(first);
        date.setDate(first.getDate() - mondayOffset + index);
        return date;
    });
}

const NAV_BUTTON_CLASS =
    "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-[background-color,color] duration-200 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white dark:focus-visible:ring-white/70 @max-[289px]:size-7";

const CLOSE_BUTTON_CLASS =
    "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors duration-200 hover:bg-neutral-200 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:bg-white/[0.06] dark:text-neutral-300 dark:hover:bg-white/[0.1] dark:hover:text-white dark:focus-visible:ring-white/70 @max-[289px]:size-7";

type DateCardProps = {
    value: Date | null;
    onOpen: () => void;
    buttonRef: RefObject<HTMLButtonElement | null>;
    controls?: string;
    inline?: boolean;
};

export function DateCard({ value, onOpen, buttonRef, controls, inline = false }: DateCardProps) {
    const date = value ?? new Date(2000, 0, 1);
    const eyebrow = value ? getOccasion(value) : "Calendar";

    return (
        <button
            ref={buttonRef}
            type="button"
            onClick={onOpen}
            aria-haspopup={inline ? undefined : "dialog"}
            aria-expanded={false}
            aria-controls={controls}
            aria-label={
                value
                    ? `Change date, currently ${CARD_DATE_FORMAT.format(value)}`
                    : "Select a day"
            }
            className="flex w-full cursor-pointer items-center justify-between gap-2 p-4 text-left text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-400 dark:text-neutral-100 dark:focus-visible:ring-white/70 @min-[290px]:gap-3 @min-[350px]:gap-4"
        >
            <span className={cn("flex min-w-0 items-center", CARD_SEASON_GAP)}>
                <SeasonBadge date={date} interactive />
                <span className="flex min-w-0 flex-col gap-1">
                    <span className="truncate text-xs font-medium leading-4 text-neutral-500 dark:text-neutral-400">
                        {eyebrow}
                    </span>
                    <span
                        className={cn(
                            "truncate font-display text-[17px] font-semibold leading-6 tracking-[-0.01em]",
                            value
                                ? "text-neutral-950 dark:text-neutral-100"
                                : "text-neutral-400 dark:text-neutral-500",
                        )}
                    >
                        {value ? CARD_DATE_FORMAT.format(value) : "Select a day"}
                    </span>
                </span>
            </span>
            <span className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors duration-200 group-hover:bg-neutral-200 group-hover:text-neutral-950 dark:bg-white/[0.06] dark:text-neutral-300 dark:group-hover:bg-white/[0.1] dark:group-hover:text-white @max-[289px]:size-9", POPUP_SHADOW)}>
                <motion.span
                    whileHover={{ rotate: -6, scale: 1.06 }}
                    transition={HOVER_TRANSITION}
                    className="inline-flex"
                >
                    <CalendarDays size={18} strokeWidth={2} aria-hidden="true" />
                </motion.span>
            </span>
        </button>
    );
}

type DatePickerPanelProps = {
    value: Date | null;
    today: Date | null;
    onChange: (date: Date) => void;
    onClose: () => void;
    closeButtonRef: RefObject<HTMLButtonElement | null>;
    panelId: string;
    titleId: string;
    animateHighlight?: boolean;
    /** True while the selection is still tracking the live "today" date. */
    followToday?: boolean;
};

export function DatePickerPanel({
    value,
    today,
    onChange,
    onClose,
    closeButtonRef,
    panelId,
    titleId,
    animateHighlight = true,
    followToday = false,
}: DatePickerPanelProps) {
    const [storedViewDate, setStoredViewDate] = useState(() =>
        startOfMonth(value ?? new Date()),
    );
    const [hasNavigated, setHasNavigated] = useState(false);
    // While the selection follows "today" and the user has not paged away,
    // derive the visible month from today so a midnight rollover into a new
    // month or year brings the grid along automatically.
    const viewDate =
        followToday && !hasNavigated && today ? startOfMonth(today) : storedViewDate;
    // Follow the month being viewed so the season icon (and highlight theme)
    // changes as the user steps through months, before a date is picked.
    const season = getSeason(viewDate);

    const days = buildDays(viewDate);
    const rows = Array.from({ length: CELL_COUNT / 7 }, (_, row) =>
        days.slice(row * 7, row * 7 + 7),
    );
    const selectedIndex = value
        ? days.findIndex((day) => isSameDay(day, value))
        : -1;
    const selectedRow = selectedIndex >= 0 ? Math.floor(selectedIndex / 7) : -1;
    const selectedCol = selectedIndex >= 0 ? selectedIndex % 7 : -1;

    const moveMonth = (offset: number) => {
        setStoredViewDate(
            new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1),
        );
        setHasNavigated(true);
    };

    const selectDay = (day: Date) => {
        // Hold the visible month where it is once the selection stops
        // tracking today, even if a rollover moved the grid a moment ago.
        if (followToday && !hasNavigated) {
            setStoredViewDate(viewDate);
        }
        onChange(day);
    };

    return (
        <div id={panelId} className="p-4 text-neutral-950 dark:text-neutral-100">
            <div className="flex items-center justify-between gap-1 @min-[350px]:gap-2">
                <div className={cn("flex min-w-0 items-center", PANEL_ICON_CENTER_LEFT, PANEL_SEASON_GAP)}>
                    <SeasonBadge date={viewDate} open />
                    <h2
                        id={titleId}
                        className="min-w-0 truncate font-display text-[15px] font-semibold leading-6 tracking-[-0.01em] text-neutral-950 dark:text-neutral-100 sm:text-base @max-[309px]:text-[13px] @max-[289px]:text-xs"
                        aria-live="polite"
                    >
                        {MONTH_FORMAT.format(viewDate)}
                    </h2>
                </div>
                <div className={cn("flex shrink-0 items-center gap-1 @max-[289px]:gap-0", PANEL_ICON_CENTER_RIGHT)}>
                    <motion.button
                        type="button"
                        onClick={() => moveMonth(-1)}
                        aria-label="Previous month"
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.94 }}
                        transition={HOVER_TRANSITION}
                        className={NAV_BUTTON_CLASS}
                    >
                        <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
                    </motion.button>
                    <motion.button
                        type="button"
                        onClick={() => moveMonth(1)}
                        aria-label="Next month"
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.94 }}
                        transition={HOVER_TRANSITION}
                        className={NAV_BUTTON_CLASS}
                    >
                        <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
                    </motion.button>
                    <motion.button
                        ref={closeButtonRef}
                        type="button"
                        onClick={onClose}
                        aria-label="Close date picker"
                        aria-expanded={true}
                        aria-controls={panelId}
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.94 }}
                        transition={HOVER_TRANSITION}
                        className={cn(CLOSE_BUTTON_CLASS, POPUP_SHADOW, "ml-2 @max-[289px]:ml-1")}
                    >
                        <X size={16} strokeWidth={2} aria-hidden="true" />
                    </motion.button>
                </div>
            </div>

            <div
                className={cn("mt-4", GRID_COLUMNS)}
                aria-hidden="true"
            >
                {WEEKDAYS.map((day) => (
                    <span
                        key={day}
                        className="flex h-4 items-center justify-center text-xs font-medium leading-none text-neutral-500 dark:text-neutral-400"
                    >
                        {day}
                    </span>
                ))}
            </div>

            <div className="relative mt-1 w-full">
                {selectedIndex >= 0 && (
                    <div
                        aria-hidden="true"
                        className={cn(
                            "pointer-events-none absolute inset-0 z-0 grid grid-rows-6",
                            GRID_COLUMNS,
                        )}
                    >
                        <motion.span
                            layout={animateHighlight}
                            transition={LAYOUT_SPRING}
                            style={{
                                gridColumnStart: selectedCol + 1,
                                gridRowStart: selectedRow + 1,
                            }}
                            className={cn(
                                "size-full rounded-full transition-colors duration-300",
                                HIGHLIGHT_SHADOW,
                                SEASON_HIGHLIGHT[season],
                            )}
                        />
                    </div>
                )}

                <div
                    role="grid"
                    aria-label="Calendar dates"
                    className="relative z-10 flex flex-col gap-1 sm:gap-3.5"
                >
                    {rows.map((row, rowIndex) => (
                        <div
                            key={rowIndex}
                            role="row"
                            className={GRID_COLUMNS}
                        >
                            {row.map((day) => {
                                const isSelected = value ? isSameDay(day, value) : false;
                                const isToday = today ? isSameDay(day, today) : false;
                                const isCurrentMonth =
                                    day.getMonth() === viewDate.getMonth() &&
                                    day.getFullYear() === viewDate.getFullYear();

                                return (
                                    <motion.button
                                        key={dateKey(day)}
                                        type="button"
                                        role="gridcell"
                                        onClick={() => selectDay(day)}
                                        aria-label={DAY_FORMAT.format(day)}
                                        aria-selected={isSelected}
                                        aria-current={isToday ? "date" : undefined}
                                        whileHover={{ scale: 1.06 }}
                                        whileTap={{ scale: 0.94 }}
                                        transition={HOVER_TRANSITION}
                                        className={cn(
                                            "relative aspect-square w-full cursor-pointer rounded-full text-sm font-medium leading-none tabular-nums transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 @max-[309px]:text-[13px]",
                                            !isSelected &&
                                                "hover:bg-neutral-100 dark:hover:bg-white/[0.06]",
                                            isToday &&
                                                !isSelected &&
                                                "ring-1 ring-inset ring-neutral-300 dark:ring-white/20",
                                            "dark:focus-visible:ring-white/70",
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "relative z-10 transition-colors duration-300",
                                                isSelected
                                                    ? "text-neutral-950"
                                                    : isCurrentMonth
                                                      ? "text-neutral-950 dark:text-neutral-100"
                                                      : "text-neutral-400 dark:text-neutral-600",
                                            )}
                                        >
                                            {day.getDate()}
                                        </span>
                                    </motion.button>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function Calendar({
    inline = false,
    initialDate,
    defaultOpen = true,
}: {
    inline?: boolean;
    initialDate?: Date;
    defaultOpen?: boolean;
} = {}) {
    const panelId = useId();
    const titleId = `${panelId}-title`;
    const [selectedDate, setSelectedDate] = useState<Date | null>(() => initialDate ?? null);
    const [today, setToday] = useState<Date | null>(null);
    // Without an explicit initialDate the calendar opens on the live date and
    // keeps following it day after day until the user picks a day themselves.
    const [followToday, setFollowToday] = useState(initialDate === undefined);
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const [highlightReady, setHighlightReady] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const restoreFocusRef = useRef(false);
    const focusCloseRef = useRef(false);
    const followTodayRef = useRef(followToday);

    useEffect(() => {
        followTodayRef.current = followToday;
    }, [followToday]);

    useIsomorphicLayoutEffect(() => {
        const now = new Date();
        setToday(now);
        setSelectedDate((current) => current ?? now);
    }, []);

    // Keep "today" accurate while the page stays open: refresh at local
    // midnight (and when a backgrounded tab becomes visible again).
    useEffect(() => {
        let timer: number | undefined;

        const syncToday = () => {
            const now = new Date();
            setToday((previous) =>
                previous && isSameDay(previous, now) ? previous : now,
            );
            if (followTodayRef.current) {
                setSelectedDate((previous) =>
                    previous && isSameDay(previous, now) ? previous : now,
                );
            }
        };

        const scheduleMidnight = () => {
            const now = new Date();
            // A tiny buffer guarantees the callback lands on the new day.
            const delay = nextMidnight(now).getTime() - now.getTime() + 50;
            timer = window.setTimeout(() => {
                syncToday();
                scheduleMidnight();
            }, delay);
        };

        const handleVisibility = () => {
            if (document.visibilityState === "visible") syncToday();
        };

        scheduleMidnight();
        document.addEventListener("visibilitychange", handleVisibility);
        window.addEventListener("focus", handleVisibility);
        return () => {
            if (timer !== undefined) window.clearTimeout(timer);
            document.removeEventListener("visibilitychange", handleVisibility);
            window.removeEventListener("focus", handleVisibility);
        };
    }, []);

    const openPicker = useCallback(() => {
        restoreFocusRef.current = false;
        focusCloseRef.current = true;
        setHighlightReady(false);
        setIsOpen(true);
    }, []);

    const closePicker = useCallback(() => {
        restoreFocusRef.current = true;
        setHighlightReady(false);
        setIsOpen(false);
    }, []);

    const handleChange = useCallback((date: Date) => {
        setFollowToday(false);
        setSelectedDate(date);
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        // Escape collapses the picker, matching the close button.
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            closePicker();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, closePicker]);

    useEffect(() => {
        if (!isOpen || !focusCloseRef.current) return;

        focusCloseRef.current = false;
        const frame = requestAnimationFrame(() => {
            closeButtonRef.current?.focus({ preventScroll: true });
        });

        return () => cancelAnimationFrame(frame);
    }, [isOpen]);

    useEffect(() => {
        if (isOpen || !restoreFocusRef.current) return;

        restoreFocusRef.current = false;
        const frame = requestAnimationFrame(() => {
            triggerRef.current?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        // Keep the highlight locked to its grid cell while the panel is
        // expanding, then enable layout animation for date-to-date moves.
        const timer = window.setTimeout(() => setHighlightReady(true), 600);
        return () => window.clearTimeout(timer);
    }, [isOpen]);

    return (
        <MotionConfig reducedMotion="user">
            <div
                className={cn(
                    inline
                        ? "relative flex w-full items-center justify-center"
                        : cn(
                              "fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                              isOpen ? "pointer-events-auto" : "pointer-events-none",
                          ),
                )}
            >
                <motion.div
                    layout
                    initial={false}
                    transition={LAYOUT_SPRING}
                    onLayoutAnimationComplete={
                        isOpen ? () => setHighlightReady(true) : undefined
                    }
                    whileHover={
                        isOpen
                            ? undefined
                            : { scale: 1.01, transition: HOVER_TRANSITION }
                    }
                    whileTap={
                        isOpen
                            ? undefined
                            : { scale: 0.985, transition: HOVER_TRANSITION }
                    }
                    role={isOpen ? (inline ? "region" : "dialog") : undefined}
                    aria-modal={isOpen && !inline ? true : undefined}
                    aria-labelledby={isOpen && selectedDate ? titleId : undefined}
                    className={cn(
                        "group @container relative w-full max-w-sm overflow-hidden",
                        inline ? (isOpen ? "z-30" : "z-10") : "pointer-events-auto my-auto",
                        CARD_SURFACE,
                        POPUP_SHADOW,
                        CARD_TRANSITION,
                        isOpen
                            ? CARD_RADIUS_OPEN
                            : [
                                  "cursor-pointer",
                                  CARD_RADIUS_CLOSED,
                                  CARD_CLOSED_HOVER,
                                  POPUP_SHADOW_HOVER,
                              ],
                    )}
                >
                    <AnimatePresence initial={false} mode="popLayout">
                        {isOpen ? (
                            <motion.div
                                key="picker"
                                layout
                                transition={LAYOUT_SPRING}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    transition: { delay: 0.08, duration: 0.3, ease: "easeOut" },
                                }}
                                exit={{
                                    opacity: 0,
                                    y: 8,
                                    transition: { duration: 0.14, ease: "easeOut" },
                                }}
                            >
                                {selectedDate ? (
                                    <DatePickerPanel
                                        value={selectedDate}
                                        today={today}
                                        onChange={handleChange}
                                        onClose={closePicker}
                                        closeButtonRef={closeButtonRef}
                                        panelId={panelId}
                                        titleId={titleId}
                                        animateHighlight={highlightReady}
                                        followToday={followToday}
                                    />
                                ) : (
                                    <div
                                        id={panelId}
                                        className="h-[400px]"
                                        aria-hidden="true"
                                    />
                                )}
                            </motion.div>
                        ) : (
                            <motion.div
                                key="card"
                                layout
                                transition={LAYOUT_SPRING}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    transition: { duration: 0.2, ease: "easeOut" },
                                }}
                                exit={{
                                    opacity: 0,
                                    y: 8,
                                    transition: { duration: 0.12, ease: "easeOut" },
                                }}
                            >
                                <DateCard
                                    value={selectedDate}
                                    onOpen={openPicker}
                                    buttonRef={triggerRef}
                                    controls={panelId}
                                    inline={inline}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </MotionConfig>
    );
}
