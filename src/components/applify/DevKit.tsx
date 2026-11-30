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
import type { ComponentType } from "react";
import type { ModuleId } from "./data";
import type { DemoControls } from "./useApplifyDemo";
import { TriageCompact, TriageFull } from "./modules/Triage";
import { ConsultationCompact, ConsultationFull } from "./modules/Consultation";
import { LaboratoryCompact, LaboratoryFull } from "./modules/Laboratory";
import { PharmacyCompact, PharmacyFull } from "./modules/Pharmacy";
import { AccountsCompact, AccountsFull } from "./modules/Accounts";
import { ClaimsCompact, ClaimsFull } from "./modules/Claims";

type View = ComponentType<{ demo?: DemoControls }>;
const views: Record<ModuleId, { Full: View; Compact: View }> = {
  triage: { Full: TriageFull, Compact: TriageCompact },
  consultation: { Full: ConsultationFull, Compact: ConsultationCompact },
  laboratory: { Full: LaboratoryFull, Compact: LaboratoryCompact },
  pharmacy: { Full: PharmacyFull, Compact: PharmacyCompact },
  accounts: { Full: AccountsFull, Compact: AccountsCompact },
  claims: { Full: ClaimsFull, Compact: ClaimsCompact },
};

type Capture = "desktop" | "compact" | null;

export function Kit() {
  const demo = useApplifyDemo();
  const { state } = demo;
  const module = moduleById[state.module];
  const [capture, setCapture] = useState<Capture>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("capture");
    if (c === "desktop" || c === "compact") setCapture(c);
    const m = params.get("module");
    if (m && m in moduleById) demo.dispatch({ type: "module", module: m as ModuleId });
  }, []);

  const view = views[state.module];
  const full = <view.Full demo={demo} />;
  const compact = <view.Compact demo={demo} />;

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
          {DEMO_NOTICE}. Desktop and compact views share one demo state: switch modules, select sample patients, change tabs and run the demonstration actions in either.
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
