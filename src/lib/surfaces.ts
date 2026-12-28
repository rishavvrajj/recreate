/**
 * Shared surface tokens for expandable showcase cards.
 * Used by MusicPlayer (reference) and Calendar so both animate between
 * the same pill radius when closed and card radius when open.
 */
export const CARD_SURFACE =
  "bg-white text-neutral-950 dark:bg-neutral-900 dark:text-neutral-100";

export const CARD_TRANSITION =
  "transition-[background-color,box-shadow,border-radius] duration-300 ease-out";

export const CARD_RADIUS_CLOSED = "rounded-[3rem]";
export const CARD_RADIUS_OPEN = "rounded-4xl";

export const CARD_CLOSED_HOVER =
  "hover:bg-neutral-100 dark:hover:bg-neutral-800/80";
