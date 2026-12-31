"use client";

import { POPUP_SHADOW } from "@/lib/shadows";
import { cn } from "@/lib/utils";
import { CalendarDays } from "lucide-react";
import { motion } from "motion/react";
import type { RefObject } from "react";
import { CARD_DATE_FORMAT, CARD_SEASON_GAP, getOccasion, HOVER_TRANSITION } from "./calendar-utils";
import { SeasonBadge } from "./season-badge";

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
