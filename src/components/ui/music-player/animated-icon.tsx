"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

type AnimatedIconProps = {
  active: boolean;
  activeKey: string;
  activeIcon: ReactNode;
  inactiveKey: string;
  inactiveIcon: ReactNode;
  containerClassName: string;
  duration: number;
  rotate?: number;
};

export function AnimatedIcon({
  active,
  activeKey,
  activeIcon,
  inactiveKey,
  inactiveIcon,
  containerClassName,
  duration,
  rotate = 0,
}: AnimatedIconProps) {
  const idleScale = rotate ? 0.5 : 0.4;
  const rotation = (angle: number) => (rotate ? { rotate: angle } : {});

  return (
    <span className={cn("relative flex items-center justify-center", containerClassName)}>
      <AnimatePresence initial={false}>
        {active ? (
          <motion.span
            key={activeKey}
            initial={{ opacity: 0, scale: idleScale, ...rotation(-rotate) }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: idleScale, ...rotation(rotate) }}
            transition={{ duration, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center"
          >
            {activeIcon}
          </motion.span>
        ) : (
          <motion.span
            key={inactiveKey}
            initial={{ opacity: 0, scale: idleScale, ...rotation(rotate) }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: idleScale, ...rotation(-rotate) }}
            transition={{ duration, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center"
          >
            {inactiveIcon}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
