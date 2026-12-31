export const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
export const CELL_COUNT = 42;
export const GRID_COLUMNS = "grid grid-cols-7 gap-1 sm:gap-3.5";

export const HOVER_TRANSITION = { duration: 0.18, ease: "easeOut" } as const;

export type Season = "winter" | "spring" | "summer" | "autumn";

export const SEASON_LABEL: Record<Season, string> = {
  winter: "Winter",
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
};

export const SEASON_ICON_SRC: Record<Season, string> = {
  winter: "/seasons/winter.webp",
  spring: "/seasons/spring.webp",
  summer: "/seasons/summer.webp",
  autumn: "/seasons/autumn.webp",
};

export const SEASON_HIGHLIGHT: Record<Season, string> = {
  winter: "bg-[#4499dc]",
  spring: "bg-[#79b38a]",
  summer: "bg-[#f89f58]",
  autumn: "bg-[#cd7e45]",
};

export const HIGHLIGHT_SHADOW =
  "shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_2px_4px_rgba(0,0,0,0.08),0_10px_20px_-6px_rgba(0,0,0,0.24),0_20px_36px_-14px_rgba(0,0,0,0.3)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.12),inset_0_1px_0_rgba(255,255,255,0.12),0_10px_22px_-8px_rgba(0,0,0,0.65),0_20px_36px_-14px_rgba(0,0,0,0.55)]";

export function getSeason(date: Date): Season {
  const month = date.getMonth();
  if (month === 11 || month <= 1) return "winter";
  if (month <= 4) return "spring";
  if (month <= 7) return "summer";
  return "autumn";
}

export const CARD_SEASON_GAP =
  "gap-1 @min-[290px]:gap-1.5 @min-[320px]:gap-2 @min-[350px]:gap-3";
export const PANEL_SEASON_GAP =
  "gap-1 @min-[290px]:gap-1.5 @min-[350px]:gap-3";

export const PANEL_ICON_CENTER_LEFT =
  "ml-[3.1429px] max-sm:@min-[290px]:ml-[calc((min(100cqw,384px)-56px)/14-16px)] @max-[289px]:ml-0";
export const PANEL_ICON_CENTER_RIGHT =
  "mr-[3.1429px] max-sm:@min-[290px]:mr-[calc((min(100cqw,384px)-56px)/14-16px)] @max-[289px]:mr-0";

export const MONTH_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

export const DAY_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

export const CARD_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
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

export function getOccasion(date: Date) {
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

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function nextMidnight(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
}

export function buildDays(viewDate: Date) {
  const first = startOfMonth(viewDate);
  const mondayOffset = (first.getDay() + 6) % 7;

  return Array.from({ length: CELL_COUNT }, (_, index) => {
    const date = new Date(first);
    date.setDate(first.getDate() - mondayOffset + index);
    return date;
  });
}

export const NAV_BUTTON_CLASS =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-[background-color,color] duration-200 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white dark:focus-visible:ring-white/70 @max-[289px]:size-7";

export const CLOSE_BUTTON_CLASS =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors duration-200 hover:bg-neutral-200 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:bg-white/[0.06] dark:text-neutral-300 dark:hover:bg-white/[0.1] dark:hover:text-white dark:focus-visible:ring-white/70 @max-[289px]:size-7";
