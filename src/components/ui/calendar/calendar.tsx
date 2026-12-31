"use client";

import { LAYOUT_SPRING } from "@/lib/motion";
import { POPUP_SHADOW, POPUP_SHADOW_HOVER } from "@/lib/shadows";
import {
  CARD_CLOSED_HOVER,
  CARD_RADIUS_CLOSED,
  CARD_RADIUS_OPEN,
  CARD_SURFACE,
  CARD_TRANSITION,
} from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { HOVER_TRANSITION, isSameDay, nextMidnight } from "./calendar-utils";
import { DateCard } from "./date-card";
import { DatePickerPanel } from "./date-picker-panel";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type CalendarProps = {
  inline?: boolean;
  initialDate?: Date;
  defaultOpen?: boolean;
};

export function Calendar({ inline = false, initialDate, defaultOpen = true }: CalendarProps = {}) {
  const panelId = useId();
  const titleId = `${panelId}-title`;
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => initialDate ?? null);
  const [today, setToday] = useState<Date | null>(null);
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

  useEffect(() => {
    let timer: number | undefined;

    const syncToday = () => {
      const now = new Date();
      setToday((previous) => (previous && isSameDay(previous, now) ? previous : now));
      if (followTodayRef.current) {
        setSelectedDate((previous) => (previous && isSameDay(previous, now) ? previous : now));
      }
    };

    const scheduleMidnight = () => {
      const now = new Date();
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

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePicker();
      }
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
          onLayoutAnimationComplete={isOpen ? () => setHighlightReady(true) : undefined}
          whileHover={isOpen ? undefined : { scale: 1.01, transition: HOVER_TRANSITION }}
          whileTap={isOpen ? undefined : { scale: 0.985, transition: HOVER_TRANSITION }}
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
              : ["cursor-pointer", CARD_RADIUS_CLOSED, CARD_CLOSED_HOVER, POPUP_SHADOW_HOVER],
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
                  <div id={panelId} className="h-[400px]" aria-hidden="true" />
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
