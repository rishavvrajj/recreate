"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type KeyboardEvent,
    type MouseEvent,
} from "react";

const FOCUSABLE_SELECTOR =
    'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

/** Manages open/close state, focus restoration, scroll lock and keyboard handling
 *  for the expandable dialog card. */
export function useDialogControls() {
    const [isOpen, setIsOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const restoreFocusRef = useRef(false);

    const openCard = useCallback(() => {
        restoreFocusRef.current = false;
        setIsOpen(true);
    }, []);

    const closeCard = useCallback(() => {
        restoreFocusRef.current = true;
        setIsOpen(false);
    }, []);

    const restoreTriggerFocus = useCallback(() => {
        if (!restoreFocusRef.current) return;
        restoreFocusRef.current = false;
        triggerRef.current?.focus({ preventScroll: true });
    }, []);

    const handleLayoutComplete = useCallback(() => {
        if (!isOpen) restoreTriggerFocus();
    }, [isOpen, restoreTriggerFocus]);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            closeCard();
        };

        document.addEventListener("keydown", handleKeyDown);
        const focusFrame = requestAnimationFrame(() => {
            closeButtonRef.current?.focus({ preventScroll: true });
        });
        const scrollTimer = window.setTimeout(() => {
            closeButtonRef.current
                ?.closest<HTMLElement>('[role="dialog"]')
                ?.scrollIntoView({ block: "center", inline: "nearest" });
        }, 360);

        return () => {
            cancelAnimationFrame(focusFrame);
            window.clearTimeout(scrollTimer);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, closeCard]);

    useEffect(() => {
        if (isOpen || !restoreFocusRef.current) return;

        const timer = window.setTimeout(restoreTriggerFocus, 700);
        return () => window.clearTimeout(timer);
    }, [isOpen, restoreTriggerFocus]);

    const handleDialogKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
        if (event.key !== "Tab") return;

        const container = event.currentTarget;
        const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
            if (active === first || !container.contains(active)) {
                event.preventDefault();
                last.focus();
            }
        } else if (active === last) {
            event.preventDefault();
            first.focus();
        }
    }, []);

    const handleBackdropClick = useCallback(
        (event: MouseEvent<HTMLDivElement>) => {
            if (isOpen && event.target === event.currentTarget) {
                closeCard();
            }
        },
        [isOpen, closeCard],
    );

    return {
        isOpen,
        openCard,
        closeCard,
        handleLayoutComplete,
        handleDialogKeyDown,
        handleBackdropClick,
        triggerRef,
        closeButtonRef,
    };
}
