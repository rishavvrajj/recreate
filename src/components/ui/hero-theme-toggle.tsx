"use client";

import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export function HeroThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  const toggle = () => {
    const isDark =
      resolvedTheme === "dark" ||
      (resolvedTheme == null && document.documentElement.classList.contains("dark"));
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      className={cn(
        "mx-[0.22em] inline-flex h-[0.82em] w-[1.26em] translate-y-[0.08em] cursor-pointer appearance-none items-center justify-center overflow-hidden rounded-[0.4em] border-0 bg-gradient-to-b from-neutral-200 via-neutral-200 to-neutral-300 p-0 align-middle shadow-[0_8px_18px_-8px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.8)] ring-1 ring-black/[0.06] transition-[transform,filter,box-shadow] duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 active:scale-[0.97] dark:from-neutral-700 dark:via-neutral-700 dark:to-neutral-800 dark:ring-white/10 dark:focus-visible:ring-white/70",
      )}
    >
      <svg viewBox="0 0 72 44" fill="none" aria-hidden="true" className="h-full w-full">
        <defs>
          <linearGradient id="hero-pill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#d4d4d8" />
          </linearGradient>
        </defs>
        <rect
          x="8"
          y="10"
          width="38"
          height="24"
          rx="12"
          fill="url(#hero-pill)"
          stroke="#ffffff"
          strokeOpacity="0.7"
          className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: isLight ? "translateX(18px)" : "translateX(0px)" }}
        />
        <g
          className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: isLight ? "translateX(-44px)" : "translateX(0px)" }}
        >
          <circle cx="58" cy="18" r="5.5" fill="#3f3f46" />
          <circle cx="58" cy="18" r="2" fill="#71717a" />
        </g>
      </svg>
    </button>
  );
}
