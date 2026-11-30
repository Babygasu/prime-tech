"use client";

/**
 * Development-only preview of the Applify EMR demonstration (route
 * /dev/applify, 404 in production).
 *
 * ?capture=desktop  renders the desktop module alone at exactly 1440×900
 * ?capture=compact  renders the compact module alone at phone width
 * Both modes cover the site chrome so screenshots show only the interface.
 */

import { useEffect, useState } from "react";
import { Container } from "@/components/ui/primitives";
import { ScaledCanvas } from "@/components/visuals/Frame";
import { APP_HEIGHT, APP_WIDTH, AppShell, CompactShell } from "./shell";
import { DEMO_NOTICE, moduleById } from "./data";
import { useApplifyDemo } from "./useApplifyDemo";
import { TriageCompact, TriageFull } from "./modules/Triage";

type Capture = "desktop" | "compact" | null;

export function Kit() {
  const demo = useApplifyDemo();
  const { state } = demo;
  const module = moduleById[state.module];
  const [capture, setCapture] = useState<Capture>(null);

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("capture");
    if (c === "desktop" || c === "compact") setCapture(c);
  }, []);

  // Stage B: only Triage exists; other modules show a placeholder workspace.
  const full = state.module === "triage" ? <TriageFull demo={demo} /> : <Placeholder label={module.label} />;
  const compact = state.module === "triage" ? <TriageCompact demo={demo} /> : <Placeholder label={module.label} />;

  if (capture) {
    return (
      <div className="fixed inset-0 z-[2147483647] overflow-auto bg-white">
        {/* Hide the Next.js dev badge so it does not appear in screenshots. */}
        <style>{"nextjs-portal{display:none!important}"}</style>
        {capture === "desktop" ? (
          <AppShell module={module} onNavigate={demo.goTo}>
            {full}
          </AppShell>
        ) : (
          // Fixed phone width: headless browsers cannot open windows this narrow.
          <div className="w-[390px]">
            <CompactShell module={module} onNavigate={demo.goTo}>
              {compact}
            </CompactShell>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-mist pb-24 pt-28">
      <Container>
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted">Development preview · not published</p>
        <h1 className="mt-2 text-[32px] font-bold tracking-[-0.03em] text-ink">Applify EMR: {module.label}</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-body">
          {DEMO_NOTICE}. Desktop and compact views share one demo state: select patients, change the triage category or complete triage in either.
        </p>

        <h2 className="mt-10 text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">
          Desktop view ({APP_WIDTH}×{APP_HEIGHT}, scaled to fit)
        </h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white shadow-frame">
          <ScaledCanvas width={APP_WIDTH} height={APP_HEIGHT} label={`Applify EMR ${module.label} demonstration with fictional data.`}>
            <AppShell module={module} onNavigate={demo.goTo}>
              {full}
            </AppShell>
          </ScaledCanvas>
        </div>

        <h2 className="mt-14 text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">Compact view (phone width)</h2>
        <div className="mt-4 w-[390px] max-w-full overflow-hidden rounded-[28px] border border-line bg-white shadow-soft">
          <CompactShell module={module} onNavigate={demo.goTo}>
            {compact}
          </CompactShell>
        </div>
      </Container>
    </div>
  );
}

function Placeholder({ label }: { label: string }) {
  return (
    <div className="grid h-full min-h-40 place-items-center rounded-2xl border border-dashed border-line text-[14px] text-muted">
      {label} module is built in Stage C.
    </div>
  );
}
