import type { Variants } from "motion/react";

export const LAYOUT_SPRING = {
    type: "spring",
    stiffness: 600,
    damping: 46,
    mass: 0.9,
} as const;

export const SOFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const staggerContainer: Variants = {
    hidden: {},
    show: {
        transition: { delayChildren: 0.1, staggerChildren: 0.045 },
    },
};

export const fadeUpItem: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.36, ease: SOFT_EASE },
    },
};
