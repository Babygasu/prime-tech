"use client";

/**
 * Six-module tour of the Applify EMR product demonstration: module tabs,
 * a short description of each, and the interactive demo (loaded lazily as
 * the visitor scrolls near it). The tabs and the demo's own navigation
 * share one state, so either can switch modules.
 */

import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { modules } from "./data";
import { moduleIcons } from "./shell";
import { useApplifyDemo } from "./useApplifyDemo";
import { ApplifyDemo, DemoSkeleton, WhenVisible } from "./lazy";

export function ModuleTour({ tone = "light", idPrefix = "applify-tour" }: { tone?: "light" | "dark"; idPrefix?: string }) {
  const demo = useApplifyDemo();
  const active = demo.state.module;
  const current = modules.find((m) => m.id === active)!;
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dark = tone === "dark";

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = modules.findIndex((m) => m.id === active);
    let next = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % modules.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + modules.length) % modules.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = modules.length - 1;
    else return;
    e.preventDefault();
    demo.goTo(modules[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Applify EMR modules"
        onKeyDown={onKeyDown}
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {modules.map((m, i) => {
          const Icon = moduleIcons[m.id];
          const selected = m.id === active;
          return (
            <button
              key={m.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`${idPrefix}-tab-${m.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${idPrefix}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => demo.goTo(m.id)}
              className={cn(
                "flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors duration-300",
                dark
                  ? selected
                    ? "bg-white text-navy-950"
                    : "bg-white/[0.06] text-navy-300 hover:bg-white/[0.1] hover:text-white"
                  : selected
                    ? "bg-accent-600 text-white"
                    : "border border-line bg-white text-charcoal-700 hover:border-charcoal-900/20 hover:text-ink",
              )}
            >
              <Icon aria-hidden className="size-4" />
              {m.label}
              <span className={cn("text-[11px] font-medium", selected ? (dark ? "text-navy-400" : "text-accent-200") : dark ? "text-navy-400" : "text-subtle")}>
                {m.group}
              </span>
            </button>
          );
        })}
      </div>

      <p className={cn("mt-4 max-w-3xl text-[15px] leading-relaxed", dark ? "text-navy-300" : "text-body")}>
        <span className={cn("font-semibold", dark ? "text-white" : "text-ink")}>{current.label}. </span>
        {current.summary} <span className={dark ? "text-navy-400" : "text-muted"}>Used by: {current.staff.role}.</span>
      </p>

      <div id={`${idPrefix}-panel`} role="tabpanel" aria-labelledby={`${idPrefix}-tab-${active}`} className="mt-6">
        <WhenVisible fallback={<DemoSkeleton tone={tone} />}>
          <ApplifyDemo
            demo={demo}
            tone={tone}
            compactPreviewHeight={560}
            frame={(visual) => (
              <div className={cn("overflow-hidden rounded-2xl border bg-white", dark ? "border-white/10 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)]" : "border-line shadow-frame")}>
                {visual}
              </div>
            )}
          />
        </WhenVisible>
      </div>
    </div>
  );
}
