'use client'

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { CONTROL_SHADOW, CONTROL_SHADOW_HOVER } from "@/lib/shadows";

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();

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
        "inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition-[background-color,color,transform] duration-200 hover:bg-neutral-200 hover:text-neutral-950 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:bg-white/[0.05] dark:text-neutral-300 dark:hover:bg-white/[0.1] dark:hover:text-white dark:focus-visible:ring-white/70",
        CONTROL_SHADOW,
        CONTROL_SHADOW_HOVER,
      )}
    >
      <Sun
        size={16}
        strokeWidth={1.9}
        aria-hidden="true"
        className="hidden dark:block"
      />
      <Moon
        size={16}
        strokeWidth={1.9}
        aria-hidden="true"
        className="block dark:hidden"
      />
    </button>
  );
}
