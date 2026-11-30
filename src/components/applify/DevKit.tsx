"use client";

/**
 * Development-only preview of the Applify EMR demonstration (route
 * /dev/applify, 404 in production).
 *
 * ?capture=desktop  renders the desktop module alone at exactly 1440×900
 * ?capture=compact  renders the compact module alone at phone width
 * ?capture=photo&photo=nurse|tablet  composites a static screen onto a site photo
 * All modes cover the site chrome so screenshots show only the interface.
 */

import { useEffect, useState } from "react";
import { Container } from "@/components/ui/primitives";
import { ScaledCanvas } from "@/components/visuals/Frame";
import { APP_HEIGHT, APP_WIDTH, AppShell, CompactShell } from "./shell";
import { DEMO_NOTICE, moduleById } from "./data";
import { useApplifyDemo } from "./useApplifyDemo";
import type { ModuleId } from "./data";
import { moduleViews as views } from "./views";

type Capture = "desktop" | "compact" | "photo" | null;

export function Kit() {
  const demo = useApplifyDemo();
  const { state } = demo;
  const module = moduleById[state.module];
  const [capture, setCapture] = useState<Capture>(null);
  const [photo, setPhoto] = useState<keyof typeof composites>("nurse");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("capture");
    if (c === "desktop" || c === "compact" || c === "photo") setCapture(c);
    setPhoto(params.get("photo") === "tablet" ? "tablet" : "nurse");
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
        {capture === "photo" ? (
          <PhotoComposite {...composites[photo]} />
        ) : capture === "desktop" ? (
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

/* ------------------------------------------------------------------ */
/* Photo composites (rendered here, saved as static images)            */
/* ------------------------------------------------------------------ */

type Quad = [number, number, number, number, number, number, number, number];

/**
 * Photos whose screens showed an older illustrative interface. Corners are
 * the visible screen area in photo pixels: top-left, top-right, bottom-right,
 * bottom-left.
 */
const composites = {
  nurse: { src: "/images/nurse-health-records-desktop.jpg", width: 1280, height: 960, module: "triage" as ModuleId, clip: undefined as string | undefined, quad: [668, 196, 1246, 93, 1220, 656, 642, 578] as Quad },
  tablet: { src: "/images/clinicians-dashboard-consultation.jpg", width: 1280, height: 853, module: "consultation" as ModuleId, quad: [245, 485, 517, 462, 593, 658, 320, 700] as Quad,
    /** Keeps the clinician’s finger, which touches the screen, in front of the interface. */
    clip: "polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, 563px 583px, 548px 596px, 537px 604px, 531px 611px, 533px 618px, 541px 621px, 556px 623px, 566px 627px, 570px 635px, 573px 644px, 579px 650px, 587px 649px, 1280px 665px, 1280px 560px, 563px 583px, 0 0)" },
};

/** CSS matrix3d mapping a w×h rectangle onto a quadrilateral. */
function quadTransform(w: number, h: number, [x0, y0, x1, y1, x2, y2, x3, y3]: Quad) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const k = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.join(",")})`;
}

function PhotoComposite({ src, width, height, module, quad, clip }: (typeof composites)[keyof typeof composites]) {
  const View = views[module].Full;
  return (
    <div className="relative overflow-hidden" style={{ width, height }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- dev-only capture */}
      <img src={src} width={width} height={height} alt="" className="absolute inset-0" />
      <div className="absolute inset-0" style={{ clipPath: clip }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: APP_WIDTH, height: APP_HEIGHT, transform: quadTransform(APP_WIDTH, APP_HEIGHT, quad) }}>
        <AppShell module={moduleById[module]}>
          <View />
        </AppShell>
        {/* Soft screen sheen so the interface sits in the light of the photo. */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.10),transparent_45%,rgb(0_0_0/0.05))]" />
      </div>
      </div>
    </div>
  );
}
