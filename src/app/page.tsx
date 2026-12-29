import type { CSSProperties } from "react";
import { ArrowDown, Layers } from "lucide-react";
import { registry } from "@/lib/registry";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CONTROL_SHADOW, CONTROL_SHADOW_HOVER, POPUP_SHADOW } from "@/lib/shadows";
import { cn } from "@/lib/utils";

const studyCount = String(registry.length).padStart(2, "0");

export default function Page() {
  return (
    <main className="relative flex min-h-screen flex-col bg-background">
      <nav
        aria-label="Site"
        className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8 lg:py-6"
      >
        <div className="flex flex-col gap-1">
         <span className="font-display font-semibold leading-[1.05] tracking-[-0.03em] text-foreground text-2xl">Study Series</span>
        </div>
        <ThemeToggle />
      </nav>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8">
        <header className="grid grid-cols-1 gap-6 pb-8 pt-2 lg:grid-cols-2 lg:gap-5 lg:pb-12 lg:pt-4">
          <div className="flex items-start">
            <a
              href="#library"
              aria-label="Jump to components"
              className={`inline-flex size-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition-[background-color,color,transform,box-shadow] duration-200 hover:bg-neutral-200 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 active:scale-95 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white/70 ${CONTROL_SHADOW} ${CONTROL_SHADOW_HOVER}`}
            >
              <ArrowDown size={17} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>

          <div className="min-w-0">
            <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-4xl xl:text-5xl">
              Study Series{" "}
              <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium leading-4 text-neutral-400 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)] dark:text-neutral-500 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
                Beta
              </span>
            </h1>
            <p className="mt-3 max-w-lg text-[15px] leading-6 text-neutral-500 dark:text-neutral-400">
              Interfaces I admire, studied and rebuilt. Each study has a live
              preview and works in light and dark mode.
            </p>

            <div className={`mt-5 flex h-12 items-center justify-between gap-4 rounded-2xl bg-white px-4 text-sm dark:bg-neutral-900 ${POPUP_SHADOW}`}>
              <span className="text-neutral-500 dark:text-neutral-400">
                Studies
              </span>
              <span className="font-medium tabular-nums text-foreground">
                {studyCount} studies
              </span>
            </div>
          </div>
        </header>

        <div
          id="library"
          className="mx-auto grid w-full max-w-3xl scroll-mt-8 grid-cols-1 items-start gap-4 sm:gap-5 xl:max-w-none xl:grid-cols-2"
        >
          {registry.map((item) => {
            const Component = item.component;
            const titleId = `${item.id}-title`;
            const frameStyle = item.frame
              ? ({
                  "--frame-max-w": `${item.frame.maxWidth}px`,
                  "--frame-max-h": `${item.frame.maxHeight}px`,
                } as CSSProperties)
              : undefined;

            return (
              <section
                key={item.id}
                id={item.id}
                aria-labelledby={titleId}
                className="flex scroll-mt-8 flex-col rounded-3xl"
              >
                {/* The 4:3 stage is the baseline; it only grows when a component's declared frame needs more room. */}
                <div
                  style={frameStyle}
                  className={cn(
                    "@container relative mt-4 flex h-[30rem] w-full min-h-[calc(var(--frame-max-h,0px)+2rem)] items-center justify-center overflow-hidden rounded-2xl bg-neutral-200 p-4 ring-1 ring-inset ring-neutral-950/5 [transform:translateZ(0)] dark:bg-neutral-950/80 dark:ring-white/10 sm:aspect-[4/3] sm:h-auto sm:min-h-[calc(var(--frame-max-h,0px)+3rem)] sm:min-w-[min(100%,calc(var(--frame-max-w,0px)+3rem))] sm:p-6",
                  )}
                >
                  <Component />
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <footer className="px-4 pb-10 pt-10 text-center text-xs font-medium tracking-[0.04em] text-neutral-400 sm:px-6 lg:px-8 dark:text-neutral-500">
        More studies coming soon
      </footer>
    </main>
  );
}
