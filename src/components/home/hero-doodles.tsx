import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

function ArrowDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 52 28"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none absolute text-neutral-500/80", className)}
    >
      <path d="M3 23C12 14 26 7 45 9" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <path
        d="m39 4 6.5 5-6 5.5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CrownDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 28"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none absolute text-neutral-500/80", className)}
    >
      <path
        d="M6.5 20.5 3.5 8l8 6L18.5 4l7 10 8-6-3 12.5h-24Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M9 24.5h18" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

function EllipseDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 164 64"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("pointer-events-none absolute text-neutral-500/80", className)}
    >
      <path
        d="M92 4c31-3 60 8 65 26 5 18-27 30-72 31C39 62 6 53 4 36 2 20 30 8 75 6c18-.8 35 .8 48 5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const PREVIEW_DECOR: Record<string, ReactNode> = {
  "contact-dock": (
    <>
      <CrownDoodle className="-top-8 left-1/2 hidden h-6 w-8 -translate-x-1/2 xl:block" />
      <ArrowDoodle className="-left-[38px] top-[calc(50%_-_3rem)] hidden h-5 w-9 -translate-y-1/2 xl:block" />
    </>
  ),
  "reaction-bar": (
    <EllipseDoodle className="left-1 top-1/2 hidden h-[4.25rem] w-[10.5rem] -translate-y-[62%] -rotate-[9deg] xl:block" />
  ),
};
