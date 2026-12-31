"use client";

import { AVATAR_SHADOW } from "@/lib/shadows";
import { cn } from "@/lib/utils";
import { getSeason, SEASON_ICON_SRC } from "./calendar-utils";

type SeasonBadgeProps = {
  date: Date;
  open?: boolean;
  interactive?: boolean;
};

export function SeasonBadge({ date, open = false, interactive = false }: SeasonBadgeProps) {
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
