import type { CSSProperties } from "react";
import { HeroThemeToggle } from "@/components/ui/hero-theme-toggle";
import { PREVIEW_DECOR } from "@/components/home/hero-doodles";
import { registry } from "@/lib/registry";
import { cn } from "@/lib/utils";

export default function Page() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-x-clip bg-background">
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
            <h1 className="mx-auto max-w-[13.5em] text-balance font-sans text-[clamp(2.5rem,7vw,4.75rem)] font-normal leading-[1.12] tracking-[-0.03em] text-neutral-500 dark:text-neutral-400">
              Making simple{" "}
              <span className="whitespace-nowrap">
                things
                <HeroThemeToggle />
              </span>{" "}
              with care, and learning{" "}
              <span className="whitespace-nowrap">
                the
                <a
                  href="https://discord.gg/9gGHVephBk"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Discord"
                  className="mx-[0.16em] inline-flex size-[1.025em] translate-x-[0.07em] translate-y-[0.06em] items-center justify-center align-middle"
                >
                  <svg
                    viewBox="0 0 640 512"
                    fill="none"
                    aria-hidden="true"
                    className="h-full w-full"
                  >
                    <defs>
                      <linearGradient id="hero-discord" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#95a1ff" />
                        <stop offset="0.55" stopColor="#7280ff" />
                        <stop offset="1" stopColor="#5865f2" />
                      </linearGradient>
                      <filter id="hero-discord-inner" x="-5%" y="-5%" width="110%" height="110%">
                        <feOffset dx="0" dy="-2" in="SourceGraphic" result="offset-up" />
                        <feGaussianBlur in="offset-up" stdDeviation="2.5" result="blur-up" />
                        <feComposite in="SourceGraphic" in2="blur-up" operator="out" result="inner-bottom" />
                        <feFlood floodColor="#2a3190" floodOpacity="0.5" result="shade-color" />
                        <feComposite in="shade-color" in2="inner-bottom" operator="in" result="inner-shade" />
                        <feComposite in="inner-shade" in2="SourceGraphic" operator="over" result="shaded" />
                        <feOffset dx="0" dy="1.5" in="SourceGraphic" result="offset-down" />
                        <feGaussianBlur in="offset-down" stdDeviation="1.5" result="blur-down" />
                        <feComposite in="SourceGraphic" in2="blur-down" operator="out" result="inner-top" />
                        <feFlood floodColor="#dfe3ff" floodOpacity="0.75" result="rim-color" />
                        <feComposite in="rim-color" in2="inner-top" operator="in" result="inner-rim" />
                        <feComposite in="inner-rim" in2="shaded" operator="over" />
                      </filter>
                      <path id="hero-discord-glyph" d="M524.531 69.836a1.5 1.5 0 0 0-.764-.7A485.065 485.065 0 0 0 404.081 32.03a1.816 1.816 0 0 0-1.923.91 337.461 337.461 0 0 0-14.9 30.6 447.848 447.848 0 0 0-134.426 0 309.541 309.541 0 0 0-15.135-30.6 1.89 1.89 0 0 0-1.924-.91A483.689 483.689 0 0 0 116.085 69.137a1.712 1.712 0 0 0-.788.676C39.068 183.651 18.186 294.69 28.43 404.354a2.016 2.016 0 0 0 .765 1.375A487.666 487.666 0 0 0 176.02 479.918a1.9 1.9 0 0 0 2.063-.676A348.2 348.2 0 0 0 208.12 430.4a1.86 1.86 0 0 0-1.019-2.588 321.173 321.173 0 0 1-45.868-21.853 1.885 1.885 0 0 1-.185-3.126c3.082-2.309 6.166-4.711 9.109-7.137a1.819 1.819 0 0 1 1.9-.256c96.229 43.917 200.41 43.917 295.5 0a1.812 1.812 0 0 1 1.924.233c2.944 2.426 6.027 4.851 9.132 7.16a1.884 1.884 0 0 1-.162 3.126 301.407 301.407 0 0 1-45.89 21.83 1.875 1.875 0 0 0-1 2.611 391.055 391.055 0 0 0 30.014 48.815 1.864 1.864 0 0 0 2.063.7A486.048 486.048 0 0 0 610.7 405.729a1.882 1.882 0 0 0 .765-1.352C623.729 277.594 590.933 167.465 524.531 69.836ZM222.491 337.58c-28.972 0-52.844-26.587-52.844-59.239S193.056 219.1 222.491 219.1c29.665 0 53.306 26.82 52.843 59.239C275.334 310.993 251.924 337.58 222.491 337.58Zm195.38 0c-28.971 0-52.843-26.587-52.843-59.239S388.437 219.1 417.871 219.1c29.667 0 53.307 26.82 52.844 59.239C470.715 310.993 447.538 337.58 417.871 337.58Z" />
                    </defs>
                    <g filter="url(#hero-discord-inner)">
                      <use href="#hero-discord-glyph" fill="url(#hero-discord)" />
                    </g>
                  </svg>
                </a>
              </span>{" "}
              people behind{" "}
              <span className="whitespace-nowrap">
                them.
                <span className="mx-[0.2em] inline-block h-[0.9em] w-[1.16em] translate-y-[0.08em] overflow-hidden rounded-[0.22em] align-middle shadow-[0_8px_18px_-8px_rgba(0,0,0,0.45)] ring-1 ring-black/[0.08] dark:ring-white/15">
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
      </div>
    </main>
  );
}
