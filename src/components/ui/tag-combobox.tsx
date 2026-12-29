'use client';

import { POPUP_SHADOW, POPUP_SHADOW_HOVER } from "@/lib/shadows";
import { CARD_SURFACE } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { LoaderCircle, X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type KeyboardEvent,
} from "react";

const SUGGESTIONS = ["Project Management", "Product Design", "Process Supervisor"];
const INITIAL_TAGS = ["Web Design", "Development"];
const INITIAL_QUERY = "Pro";

const FIELD_HOVER = "hover:bg-neutral-50 dark:hover:bg-neutral-800/70";

const ACCENT = "text-[#1DA1F2]";
const FOCUS_RING =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:focus-visible:ring-white/70";

const OPTION_BASE = cn(
    "group flex h-8 w-full cursor-pointer items-center rounded-[0.65rem] px-2 text-left text-xs font-medium leading-none transition-colors duration-150 @min-[380px]:px-2.5 @min-[380px]:text-[13px]",
    FOCUS_RING,
);

const OPTION_ACTIVE = "bg-[#1DA1F2] text-white";
const OPTION_IDLE =
    "text-neutral-600 hover:bg-[#1DA1F2]/10 hover:text-[#1DA1F2] dark:text-neutral-300 dark:hover:bg-[#1DA1F2]/15 dark:hover:text-[#1DA1F2]";

function optionId(option: string) {
    return `tag-combobox-option-${option.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function HighlightedOption({
    text,
    query,
    active,
}: {
    text: string;
    query: string;
    active: boolean;
}) {
    const normalized = query.trim().toLowerCase();
    const matchIndex = normalized ? text.toLowerCase().indexOf(normalized) : -1;

    if (matchIndex < 0) {
        return (
            <span className={cn("truncate", active ? "text-white" : undefined)}>
                {text}
            </span>
        );
    }

    const before = text.slice(0, matchIndex);
    const match = text.slice(matchIndex, matchIndex + normalized.length);
    const after = text.slice(matchIndex + normalized.length);

    return (
        <span className={cn("truncate", active ? "text-white" : undefined)}>
            {before}
            <span
                className={cn(
                    "font-semibold",
                    active ? "text-white" : ACCENT,
                )}
            >
                {match}
            </span>
            {after}
        </span>
    );
}

export function TagCombobox() {
    const [tags, setTags] = useState<string[]>(INITIAL_TAGS);
    const [query, setQuery] = useState(INITIAL_QUERY);
    const [isOpen, setIsOpen] = useState(true);
    const [activeIndex, setActiveIndex] = useState(0);
    const [status, setStatus] = useState("");

    const inputRef = useRef<HTMLInputElement>(null);

    const trimmedQuery = query.trim().toLowerCase();
    const filtered = SUGGESTIONS.filter(
        (option) =>
            !tags.includes(option) &&
            (trimmedQuery === "" || option.toLowerCase().includes(trimmedQuery)),
    );
    const safeActiveIndex =
        filtered.length === 0 ? -1 : Math.min(Math.max(activeIndex, 0), filtered.length - 1);
    const activeOption = safeActiveIndex >= 0 ? filtered[safeActiveIndex] : undefined;
    const isSearching = query.trim().length > 0;

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const addTag = useCallback(
        (raw: string) => {
            const value = raw.trim();
            if (!value) return;
            if (tags.includes(value)) {
                setQuery("");
                setStatus(`${value} is already added`);
                inputRef.current?.focus();
                return;
            }
            setTags((previous) => [...previous, value]);
            setQuery("");
            setActiveIndex(0);
            setIsOpen(true);
            setStatus(`${value} added`);
            inputRef.current?.focus();
        },
        [tags],
    );

    const removeTag = useCallback((value: string) => {
        setTags((previous) => previous.filter((tag) => tag !== value));
        setStatus(`${value} removed`);
        setIsOpen(true);
        inputRef.current?.focus();
    }, []);

    const handleQueryChange = useCallback((value: string) => {
        setQuery(value);
        setActiveIndex(0);
        setIsOpen(true);
    }, []);

    const handleInputKeyDown = useCallback(
        (event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === "ArrowDown") {
                event.preventDefault();
                setIsOpen(true);
                if (filtered.length === 0) return;
                setActiveIndex((safeActiveIndex + 1) % filtered.length);
                return;
            }
            if (event.key === "ArrowUp") {
                event.preventDefault();
                setIsOpen(true);
                if (filtered.length === 0) return;
                setActiveIndex((safeActiveIndex - 1 + filtered.length) % filtered.length);
                return;
            }
            if (event.key === "Enter") {
                if (isOpen && activeOption) {
                    event.preventDefault();
                    addTag(activeOption);
                } else if (query.trim()) {
                    event.preventDefault();
                    addTag(query);
                }
                setIsOpen(false);
                return;
            }
            if (event.key === "Escape") {
                if (isOpen) {
                    event.preventDefault();
                    setIsOpen(false);
                }
                return;
            }
            if (event.key === "Backspace" && query === "" && tags.length > 0) {
                event.preventDefault();
                removeTag(tags[tags.length - 1]);
                return;
            }
            if (event.key === "Tab") {
                setIsOpen(false);
            }
        },
        [activeOption, addTag, filtered.length, isOpen, query, removeTag, safeActiveIndex, tags],
    );

    return (
        <MotionConfig reducedMotion="user">
            <div className="@container flex h-full w-full items-center justify-center px-2 sm:px-4">
                <div className="relative h-[178px] w-full max-w-sm @min-[380px]:h-[182px]">
                    <div className="absolute inset-x-0 top-0">
                        <div
                            onClick={() => inputRef.current?.focus()}
                            className={cn(
                                "flex min-h-9 w-full cursor-text flex-wrap items-center gap-1.5 rounded-[0.9rem] px-1.5 py-1.5 transition-[background-color,box-shadow] duration-200 ease-out @min-[380px]:gap-2 @min-[380px]:px-2",
                                CARD_SURFACE,
                                FIELD_HOVER,
                                POPUP_SHADOW,
                                POPUP_SHADOW_HOVER,
                            )}
                        >
                            {tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="inline-flex h-6 shrink-0 items-center gap-0.5 rounded-[0.45rem] bg-neutral-200/80 pl-2 pr-1 text-[11px] font-medium leading-none text-neutral-800 transition-colors duration-150 dark:bg-white/[0.08] dark:text-neutral-100 @min-[380px]:gap-1 @min-[380px]:pl-2.5 @min-[380px]:pr-1.5 @min-[380px]:text-xs"
                                >
                                    <span className="max-w-36 truncate @min-[380px]:max-w-40">
                                        {tag}
                                    </span>
                                    <button
                                        type="button"
                                        aria-label={`Remove ${tag}`}
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            removeTag(tag);
                                        }}
                                        className="group inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors duration-150 hover:bg-[#1DA1F2]/10 hover:text-[#1DA1F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-400 dark:hover:bg-[#1DA1F2]/15 dark:hover:text-[#1DA1F2] dark:focus-visible:ring-white/70 @min-[380px]:size-[18px]"
                                    >
                                        <X
                                            aria-hidden="true"
                                            size={11}
                                            strokeWidth={2.25}
                                            className="transition-transform duration-200 ease-out group-hover:scale-110 group-focus-visible:scale-110"
                                        />
                                    </button>
                                </span>
                            ))}

                            <input
                                ref={inputRef}
                                type="text"
                                role="combobox"
                                aria-label="Add a tag"
                                aria-expanded={isOpen}
                                aria-controls="tag-combobox-listbox"
                                aria-autocomplete="list"
                                aria-activedescendant={
                                    isOpen && activeOption ? optionId(activeOption) : undefined
                                }
                                autoComplete="off"
                                spellCheck={false}
                                value={query}
                                onChange={(event) => handleQueryChange(event.target.value)}
                                onFocus={() => setIsOpen(true)}
                                onKeyDown={handleInputKeyDown}
                                placeholder={tags.length > 0 ? "Add a tag" : "Search tags"}
                                className="h-6 min-w-[2.25rem] flex-1 bg-transparent px-0.5 text-xs font-medium leading-6 text-neutral-950 caret-[#1DA1F2] outline-none placeholder:text-neutral-400 dark:text-white dark:placeholder:text-neutral-500 @min-[380px]:text-[13px]"
                            />

                            {isSearching && (
                                <LoaderCircle
                                    aria-hidden="true"
                                    strokeWidth={2}
                                    className="size-4 shrink-0 animate-spin text-[#1DA1F2]"
                                />
                            )}
                        </div>

                        <AnimatePresence>
                            {isOpen && (
                                <motion.div
                                    key="tag-combobox-popup"
                                    initial={{ opacity: 0, scale: 0.96, y: -4 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.96, y: -4 }}
                                    transition={{ duration: 0.16, ease: "easeOut" }}
                                    className={cn(
                                        "absolute right-0 top-full z-20 mt-2 w-40 origin-top-right rounded-[1.15rem] p-1.5 @min-[380px]:w-44 @min-[380px]:rounded-[1.25rem] @min-[380px]:p-2",
                                        CARD_SURFACE,
                                        POPUP_SHADOW,
                                    )}
                                >
                                    <div
                                        id="tag-combobox-listbox"
                                        role="listbox"
                                        aria-label="Suggestions"
                                        className="flex flex-col gap-0.5"
                                    >
                                        <div
                                            role="presentation"
                                            className="px-2 pb-0.5 pt-0.5 text-[10px] font-medium leading-4 text-neutral-500 dark:text-neutral-400 @min-[380px]:px-2.5"
                                        >
                                            Suggestions
                                        </div>

                                        {filtered.length > 0 ? (
                                            <div role="presentation" className="flex flex-col gap-0.5">
                                                {filtered.map((option, index) => {
                                                    const active = index === safeActiveIndex;
                                                    return (
                                                        <button
                                                            key={option}
                                                            id={optionId(option)}
                                                            type="button"
                                                            role="option"
                                                            tabIndex={-1}
                                                            aria-selected={active}
                                                            onPointerEnter={() => setActiveIndex(index)}
                                                            onClick={() => addTag(option)}
                                                            className={cn(
                                                                OPTION_BASE,
                                                                active ? OPTION_ACTIVE : OPTION_IDLE,
                                                            )}
                                                        >
                                                            <HighlightedOption
                                                                text={option}
                                                                query={query}
                                                                active={active}
                                                            />
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="px-2 py-2 text-xs text-neutral-500 dark:text-neutral-400 @min-[380px]:px-2.5">
                                                No suggestions
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <span role="status" aria-live="polite" className="sr-only">
                            {status}
                        </span>
                    </div>
                </div>
            </div>
        </MotionConfig>
    );
}
