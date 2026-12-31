"use client";

import { LAYOUT_SPRING } from "@/lib/motion";
import { POPUP_SHADOW } from "@/lib/shadows";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { motion } from "motion/react";
import { useState, type RefObject } from "react";
import {
  buildDays,
  CELL_COUNT,
  CLOSE_BUTTON_CLASS,
  DAY_FORMAT,
  dateKey,
  getSeason,
  GRID_COLUMNS,
  HIGHLIGHT_SHADOW,
  HOVER_TRANSITION,
  isSameDay,
  MONTH_FORMAT,
  NAV_BUTTON_CLASS,
  PANEL_ICON_CENTER_LEFT,
  PANEL_ICON_CENTER_RIGHT,
  PANEL_SEASON_GAP,
  SEASON_HIGHLIGHT,
  startOfMonth,
  WEEKDAYS,
} from "./calendar-utils";
import { SeasonBadge } from "./season-badge";

type DatePickerPanelProps = {
  value: Date | null;
  today: Date | null;
  onChange: (date: Date) => void;
  onClose: () => void;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
  panelId: string;
  titleId: string;
  animateHighlight?: boolean;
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
  const [storedViewDate, setStoredViewDate] = useState(() => startOfMonth(value ?? new Date()));
  const [hasNavigated, setHasNavigated] = useState(false);
  const viewDate = followToday && !hasNavigated && today ? startOfMonth(today) : storedViewDate;
  const season = getSeason(viewDate);

  const days = buildDays(viewDate);
  const rows = Array.from({ length: CELL_COUNT / 7 }, (_, row) =>
    days.slice(row * 7, row * 7 + 7),
  );
  const selectedIndex = value ? days.findIndex((day) => isSameDay(day, value)) : -1;
  const selectedRow = selectedIndex >= 0 ? Math.floor(selectedIndex / 7) : -1;
  const selectedCol = selectedIndex >= 0 ? selectedIndex % 7 : -1;

  const moveMonth = (offset: number) => {
    setStoredViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1));
    setHasNavigated(true);
  };

  const selectDay = (day: Date) => {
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

      <div className={cn("mt-4", GRID_COLUMNS)} aria-hidden="true">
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

        <div role="grid" aria-label="Calendar dates" className="relative z-10 flex flex-col gap-1 sm:gap-3.5">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} role="row" className={GRID_COLUMNS}>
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
                      !isSelected && "hover:bg-neutral-100 dark:hover:bg-white/[0.06]",
                      isToday && !isSelected && "ring-1 ring-inset ring-neutral-300 dark:ring-white/20",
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
