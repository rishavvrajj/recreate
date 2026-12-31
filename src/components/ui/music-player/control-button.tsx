"use client";

import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import type { ReactNode } from "react";

const SKIP_BUTTON_CLASS =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors duration-200 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 disabled:pointer-events-none disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white dark:focus-visible:ring-white/70";

const SPOTIFY_GREEN = "text-[#1DB954] hover:text-[#1DB954]";
const INACTIVE_CONTROL = "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white";

type ControlButtonProps = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  active?: boolean;
  indicator?: boolean;
  children: ReactNode;
};

export function ControlButton({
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
