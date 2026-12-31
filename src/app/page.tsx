import type { CSSProperties, ReactNode } from "react";
import { FaDiscord, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { registry } from "@/lib/registry";
import { HeroThemeToggle } from "@/components/ui/hero-theme-toggle";
import { cn } from "@/lib/utils";

const X_URL = "https://x.com/rishavvrajj";

const SOCIALS = [
  { label: "X", href: X_URL, Icon: FaXTwitter },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/rishavv-rajj/", Icon: FaLinkedinIn },
  { label: "Discord", href: "https://discord.gg/9gGHVephBk", Icon: FaDiscord },
];

/* ------------------------------------------------------------------ */
/* Hand-drawn margin notes                                             */
/* ------------------------------------------------------------------ */

function ArrowDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 52 28"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none absolute text-neutral-500/80", className)}
    >
      <path
        d="M3 23C12 14 26 7 45 9"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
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

/* ------------------------------------------------------------------ */
/* Decoration keyed by study id                                        */
/* ------------------------------------------------------------------ */

const PREVIEW_DECOR: Record<string, ReactNode> = {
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

export default function Page() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-x-clip bg-background">
      {/* Backdrop: paper grain in dark mode. */}
      <div
        aria-hidden="true"
        className="grain pointer-events-none absolute inset-0 hidden opacity-[0.045] mix-blend-soft-light dark:block"
      />

      <div className="relative flex flex-1 flex-col">
        <section
          id="top"
          className="relative mx-auto w-full max-w-[1240px] px-6 pb-10 pt-10 sm:px-10 sm:pt-12 lg:pb-12 lg:pt-14"
        >
          <div className="flex flex-col items-center text-center">
            <h1 className="mx-auto max-w-[13em] text-balance font-sans text-[clamp(2.5rem,7vw,4.75rem)] font-normal leading-[1.12] tracking-[-0.03em] text-neutral-500 dark:text-neutral-400">
              Making simple{" "}
              <span className="whitespace-nowrap">
                things
                <HeroThemeToggle />
              </span>{" "}
              with care, and learning{" "}
              <span className="whitespace-nowrap">
                the
                <span className="mx-[0.16em] inline-flex size-[0.82em] translate-y-[0.06em] items-center justify-center align-middle drop-shadow-[0_6px_10px_rgba(240,67,46,0.3)]">
                  <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className="h-full w-full">
                    <defs>
                      <radialGradient id="hero-aster" cx="50%" cy="42%" r="62%">
                        <stop offset="0" stopColor="#ffe0b0" />
                        <stop offset="0.45" stopColor="#ff8a5c" />
                        <stop offset="1" stopColor="#ef3e2a" />
                      </radialGradient>
                    </defs>
                    <g fill="url(#hero-aster)">
                      {[0, 60, 120, 180, 240, 300].map((angle) => (
                        <rect
                          key={angle}
                          x="27"
                          y="3"
                          width="10"
                          height="58"
                          rx="5"
                          transform={`rotate(${angle} 32 32)`}
                        />
                      ))}
                      <circle cx="32" cy="32" r="6" fill="#ffd9a8" fillOpacity="0.7" />
                    </g>
                  </svg>
                </span>
              </span>{" "}
              people behind{" "}
              <span className="whitespace-nowrap">
                them.
                <span className="mx-[0.2em] inline-block h-[0.9em] w-[1.16em] translate-y-[0.08em] overflow-hidden rounded-[0.22em] align-middle shadow-[0_8px_18px_-8px_rgba(0,0,0,0.45)] ring-1 ring-black/[0.08] dark:ring-white/15">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/rishav-cta.png"
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover object-[50%_30%]"
                  />
                </span>
              </span>
            </h1>

            <p className="mt-4 font-serif text-[clamp(0.95rem,1.6vw,1.15rem)] italic leading-none text-neutral-400 dark:text-neutral-500">
              Sketching ideas until they make sense.
            </p>
          </div>
        </section>

        <section
          id="studies"
          aria-label="Studies"
          className="mx-auto w-full max-w-[1240px] scroll-mt-8 px-6 pb-10 sm:px-10"
        >
          <div className="grid grid-cols-1 gap-x-10 gap-y-8 xl:grid-cols-2 xl:gap-y-10">
            {registry.map((item, index) => {
              const Component = item.preview ?? item.component;
              const labelOnRight = index % 2 === 1;
              const titleId = `${item.id}-title`;
              // Every preview lives in a slot sized to the component's largest
              // state, so opening, closing or expanding a component never
              // changes the height or width of the page.
              const frameStyle = {
                "--frame-max-w": `${item.frame?.maxWidth ?? 384}px`,
                "--frame-max-h": `${item.frame?.maxHeight ?? 112}px`,
              } as CSSProperties;

              return (
                <article
                  key={item.id}
                  id={item.id}
                  aria-labelledby={titleId}
                  className={cn(
                    "flex scroll-mt-8 flex-col gap-7 xl:flex-row xl:items-center xl:gap-5",
                    labelOnRight && "xl:flex-row-reverse",
                  )}
                >
                  <div className="relative w-full shrink-0 xl:w-[8.5rem]">
                    <p className="font-display text-[14px] font-semibold leading-none tabular-nums text-neutral-500 dark:text-neutral-400">
                      {item.index}.
                    </p>
                    <h2
                      id={titleId}
                      className="mt-2 font-display text-[18px] font-bold leading-[1.15] tracking-[-0.03em] text-neutral-900 dark:text-neutral-100"
                    >
                      {item.title}
                    </h2>
                    <p className="mt-2.5 text-[12px] leading-[1.55] text-neutral-500 xl:max-w-[10.5rem] dark:text-neutral-400">
                      {item.description}
                    </p>
                    <p className="mt-3.5 text-[11px] leading-none text-neutral-500/90 dark:text-neutral-500">
                      {item.tags.map((tag, tagIndex) => (
                        <span key={tag}>
                          {tagIndex > 0 && <span className="mx-1.5">·</span>}
                          #{tag}
                        </span>
                      ))}
                    </p>
                  </div>

                  <div className="relative flex min-w-0 flex-1 justify-center">
                    <div
                      style={frameStyle}
                      className="relative flex h-[var(--frame-max-h)] w-full max-w-[calc(var(--frame-max-w)+2rem)] items-center justify-center"
                    >
                      {PREVIEW_DECOR[item.id]}
                      <Component />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <footer className="relative mt-auto">
          <div className="relative mx-auto flex w-full max-w-[1240px] items-center justify-end gap-5 px-6 pb-10 pt-16 sm:px-10">
            <nav aria-label="Social links" className="flex items-center gap-4">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={label}
                  className="inline-flex size-6 items-center justify-center text-neutral-500 transition-[color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-300 dark:hover:text-white dark:focus-visible:ring-white/70"
                >
                  <Icon aria-hidden="true" className="size-[17px]" />
                </a>
              ))}
            </nav>
          </div>
        </footer>
      </div>
    </main>
  );
}
