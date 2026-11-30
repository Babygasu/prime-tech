"use client";

/**
 * Applify EMR demonstration: presentation modes used on the website.
 *
 * ApplifyDemo   interactive demo that picks its layout from the space it has:
 *               the full desktop application scaled to fit, or the compact
 *               phone layout. Includes the demo notice, a pause control when
 *               modules rotate, and a full-screen view.
 * AppCanvas     the desktop application scaled to its container (interactive
 *               or a static, hidden-from-assistive-tech picture).
 *
 * Everything runs on local fictional data. Nothing is stored or sent.
 */

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { motion } from "motion/react";
import { Maximize2, Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { DEMO_NOTICE, moduleById, type ModuleId } from "./data";
import { APP_HEIGHT, APP_WIDTH, AppShell, CompactShell, Wordmark } from "./shell";
import { moduleViews } from "./views";
import type { DemoApi } from "./useApplifyDemo";

/** Below this container width the compact (phone) layout is used. */
const COMPACT_BELOW = 880;

function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number | null] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

function useSize<T extends HTMLElement>(): [RefObject<T | null>, { w: number; h: number } | null] {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

/* ------------------------------------------------------------------ */
/* Module content                                                      */
/* ------------------------------------------------------------------ */

/** Desktop application for the current module, with a soft cross-fade between modules. */
function DesktopApp({ demo, module }: { demo?: DemoApi; module: ModuleId }) {
  const View = moduleViews[module].Full;
  return (
    <AppShell module={moduleById[module]} onNavigate={demo?.goTo}>
      {/* Fade-in only (no exit animation), so the new module is always rendered immediately. */}
      <motion.div key={module} className="h-full" initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        <View demo={demo} />
      </motion.div>
    </AppShell>
  );
}

function CompactApp({ demo, module }: { demo?: DemoApi; module: ModuleId }) {
  const View = moduleViews[module].Compact;
  return (
    <CompactShell module={moduleById[module]} onNavigate={demo?.goTo}>
      <View demo={demo} />
    </CompactShell>
  );
}

/* ------------------------------------------------------------------ */
/* Canvas                                                              */
/* ------------------------------------------------------------------ */

/**
 * The desktop application at its fixed size, scaled to the container width.
 * Interactive canvases stay in the accessibility tree; static ones are a
 * labelled picture whose contents are hidden and cannot be focused.
 */
export function AppCanvas({
  demo,
  module = demo?.state.module ?? "triage",
  label,
  interactive = true,
  className,
}: {
  demo?: DemoApi;
  module?: ModuleId;
  label: string;
  interactive?: boolean;
  className?: string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const scale = width ? width / APP_WIDTH : 1;
  return (
    <div
      ref={ref}
      role={interactive ? "group" : "img"}
      aria-label={label}
      className={cn("relative w-full overflow-hidden", className)}
      style={{ aspectRatio: `${APP_WIDTH} / ${APP_HEIGHT}` }}
    >
      <div
        aria-hidden={interactive ? undefined : true}
        inert={interactive ? undefined : true}
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: APP_WIDTH, height: APP_HEIGHT, transform: `scale(${scale})`, visibility: width ? "visible" : "hidden" }}
      >
        <DesktopApp demo={interactive ? demo : undefined} module={module} />
      </div>
    </div>
  );
}

/** Scales the desktop application to fit inside its parent (full-screen view). */
function ContainCanvas({ demo, label }: { demo: DemoApi; label: string }) {
  const [ref, size] = useSize<HTMLDivElement>();
  const scale = size ? Math.min(size.w / APP_WIDTH, size.h / APP_HEIGHT) : 1;
  return (
    <div ref={ref} className="relative size-full">
      {size ? (
        <div
          role="group"
          aria-label={label}
          className="absolute left-1/2 top-1/2 overflow-hidden rounded-xl bg-white shadow-frame"
          style={{ width: APP_WIDTH * scale, height: APP_HEIGHT * scale, transform: "translate(-50%, -50%)" }}
        >
          <div className="origin-top-left" style={{ width: APP_WIDTH, height: APP_HEIGHT, transform: `scale(${scale})` }}>
            <DesktopApp demo={demo} module={demo.state.module} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Full screen                                                         */
/* ------------------------------------------------------------------ */

function FullscreenDialog({ demo, open, onClose, label }: { demo: DemoApi; open: boolean; onClose: () => void; label: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [bodyRef, width] = useWidth<HTMLDivElement>();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!open && d.open) d.close();
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const compact = width !== null && width < COMPACT_BELOW;

  return (
    <dialog
      ref={ref}
      aria-label={`${label} (full screen)`}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-navy-950 p-0 text-white backdrop:bg-navy-950/80"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
          <Wordmark size="sm" className="text-white [&>span:last-child]:text-accent-300" />
          <span className="hidden text-[12px] text-navy-300 sm:inline">{DEMO_NOTICE}</span>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-[13px] font-semibold text-white transition-colors hover:border-white/35 hover:bg-white/5"
          >
            <X aria-hidden className="size-4" />
            Close
          </button>
        </div>
        <div ref={bodyRef} className={cn("min-h-0 flex-1", compact ? "overflow-y-auto overscroll-contain" : "p-4 sm:p-6")}>
          {open && width !== null ? (
            compact ? (
              <div className="mx-auto max-w-[520px] bg-paper">
                <CompactApp demo={demo} module={demo.state.module} />
              </div>
            ) : (
              <ContainCanvas demo={demo} label={label} />
            )
          ) : null}
        </div>
        <p className="border-t border-white/10 px-4 py-2 text-center text-[11.5px] text-navy-300 sm:hidden">{DEMO_NOTICE}</p>
      </div>
    </dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Interactive demo                                                    */
/* ------------------------------------------------------------------ */

export function ApplifyDemo({
  demo,
  label = "Applify EMR product demonstration with fictional data",
  tone = "light",
  compactPreviewHeight,
  toolbar = "below",
  frame,
  className,
}: {
  demo: DemoApi;
  label?: string;
  tone?: "light" | "dark";
  /**
   * When set, the phone layout is shown as a non-interactive preview of this
   * height; visitors open the full-screen view to use it.
   */
  compactPreviewHeight?: number;
  toolbar?: "below" | "none";
  /** Wraps the visual (not the toolbar), e.g. in a window bezel. */
  frame?: (visual: ReactNode) => ReactNode;
  className?: string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [fullscreen, setFullscreen] = useState(false);
  const compact = width !== null && width < COMPACT_BELOW;
  const preview = compact && compactPreviewHeight !== undefined;

  const openFullscreen = () => {
    // Opening the full view counts as the visitor taking control: stop rotating modules.
    demo.goTo(demo.state.module);
    setFullscreen(true);
  };

  const visual = (
      <div ref={ref} {...demo.holdHandlers}>
        {width === null ? (
          <div className="aspect-[16/9] w-full" />
        ) : compact ? (
          preview ? (
            <div className="relative overflow-hidden" style={{ height: compactPreviewHeight }}>
              <div aria-hidden inert className="mx-auto max-w-[520px]">
                <CompactApp module={demo.state.module} demo={undefined} />
              </div>
              <div className="absolute inset-x-0 bottom-0 flex h-32 items-end justify-center bg-gradient-to-t from-white via-white/90 to-transparent pb-5">
                <button
                  type="button"
                  onClick={openFullscreen}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-accent-600 px-5 text-[14px] font-semibold text-white shadow-soft transition-colors hover:bg-accent-700"
                >
                  <Maximize2 aria-hidden className="size-4" />
                  Open interactive demo
                </button>
              </div>
            </div>
          ) : (
            <div role="group" aria-label={label} className="mx-auto max-w-[520px]">
              <CompactApp demo={demo} module={demo.state.module} />
            </div>
          )
        ) : (
          <AppCanvas demo={demo} label={label} />
        )}
      </div>
  );

  return (
    <div className={className}>
      {frame ? frame(visual) : visual}

      {toolbar === "below" ? (
        <DemoToolbar demo={demo} tone={tone} onFullscreen={openFullscreen} hideFullscreen={preview} />
      ) : null}

      <FullscreenDialog demo={demo} open={fullscreen} onClose={() => setFullscreen(false)} label={label} />
    </div>
  );
}

export function DemoToolbar({
  demo,
  tone = "light",
  onFullscreen,
  hideFullscreen,
  className,
}: {
  demo: DemoApi;
  tone?: "light" | "dark";
  onFullscreen: () => void;
  hideFullscreen?: boolean;
  className?: string;
}) {
  const button = cn(
    "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors",
    tone === "light" ? "border border-line bg-white text-ink hover:bg-mist" : "border border-white/15 text-white hover:border-white/35 hover:bg-white/5",
  );
  return (
    <div className={cn("mt-3 flex flex-wrap items-center gap-2 px-1", className)}>
      <p className={cn("mr-auto flex items-center gap-2 text-[12px] font-medium", tone === "light" ? "text-muted" : "text-navy-300")}>
        <span aria-hidden className="size-1.5 rounded-full bg-signal-500" />
        {DEMO_NOTICE}
      </p>
      {demo.canAutoplay ? (
        <button type="button" onClick={demo.togglePause} aria-pressed={demo.paused} className={button}>
          {demo.paused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
          {demo.paused ? "Resume tour" : "Pause tour"}
        </button>
      ) : null}
      {hideFullscreen ? null : (
        <button type="button" onClick={onFullscreen} className={button}>
          <Maximize2 aria-hidden className="size-3.5" />
          Full screen
        </button>
      )}
    </div>
  );
}

/** Static desktop screen for a given module (initial demo state, no interaction). */
export function StaticScreen({ module, label }: { module: ModuleId; label: string }) {
  return <AppCanvas module={module} label={label} interactive={false} />;
}
