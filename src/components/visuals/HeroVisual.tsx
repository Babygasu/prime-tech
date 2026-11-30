"use client";

import { motion } from "motion/react";
import { ApplifyDemo } from "@/components/applify/lazy";
import { useApplifyDemo } from "@/components/applify/useApplifyDemo";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Hero product shot: the Applify EMR product demonstration in a soft app
 * window. Modules rotate (paused on hover or focus, off for reduced motion,
 * stopped once the visitor takes control). Phones get a compact preview that
 * opens the full interactive demo.
 */
export function HeroVisual() {
  const demo = useApplifyDemo({ autoplayMs: 6500 });

  return (
    <div className="relative mx-auto mt-6 w-full max-w-[1240px] px-3 sm:mt-12 sm:px-6 lg:mt-16 lg:px-8">
      {/* Soft pale-blue halo that separates the window from the page */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-[3%] -top-6 bottom-4 -z-10 rounded-[48px] bg-[radial-gradient(closest-side,rgb(184_211_247/0.95),rgb(210_230_252/0.5)_65%,transparent)] blur-2xl sm:-inset-x-[2%] sm:-top-8 sm:rounded-[64px] sm:blur-3xl"
      />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.32 }}>
        <ApplifyDemo
          demo={demo}
          label="Applify EMR product demonstration with fictional data. Use the module navigation to explore Triage, Consultation, Laboratory, Pharmacy, Accounts and Claims."
          compactPreviewHeight={440}
          frame={(visual) => (
            // Bezel
            <div className="rounded-t-[20px] rounded-b-[14px] border border-charcoal-900/[0.12] bg-white/80 p-1 shadow-lift ring-1 ring-white/80 backdrop-blur-sm sm:rounded-t-[26px] sm:rounded-b-[16px] sm:p-2 sm:shadow-frame sm:ring-white/70">
              <div className="overflow-hidden rounded-t-[15px] rounded-b-[10px] border border-line bg-white sm:rounded-t-[20px]">
                <WindowBar />
                {visual}
              </div>
            </div>
          )}
        />
      </motion.div>
    </div>
  );
}

/** App window top bar naming the product demonstration. */
function WindowBar() {
  return (
    <div className="flex h-8 items-center gap-2 border-b border-line bg-mist/80 px-2.5 sm:h-11 sm:px-4">
      <span aria-hidden className="flex gap-1.5">
        <span className="size-2 rounded-full bg-charcoal-300/70 sm:size-2.5" />
        <span className="size-2 rounded-full bg-charcoal-300/70 sm:size-2.5" />
        <span className="size-2 rounded-full bg-charcoal-300/70 sm:size-2.5" />
      </span>
      <span className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-0.5 text-[10px] font-medium text-muted shadow-xs sm:px-3.5 sm:text-[11.5px]">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-signal-500" />
        <span>Applify EMR</span>
        <span className="text-subtle">· Product demonstration</span>
      </span>
      <span aria-hidden="true" className="w-[36px] sm:w-[54px]" />
    </div>
  );
}
