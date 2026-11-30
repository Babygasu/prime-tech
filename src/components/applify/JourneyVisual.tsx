"use client";

/**
 * Compact animated patient journey for the homepage Applify EMR intro.
 * Builds on the Patient Journey Simulator: one sample outpatient visit,
 * step by step, using the same fictional data as the product demonstration.
 *
 * Rotates while in view (paused on hover or focus, off for reduced motion,
 * stopped once the visitor picks a step).
 */

import { useEffect, useRef, useState, type FocusEvent } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowRight, CheckCircle2, FileText, Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  bill,
  cedi,
  claimsBatch,
  consultation,
  fbcResults,
  labRequest,
  malariaRdt,
  patients,
  prescription,
  staff,
  triageRecord,
  vitals,
  type ModuleId,
} from "./data";
import { moduleIcons } from "./shell";

type Status = "normal" | "alert" | "ok";
type Step = {
  module: ModuleId;
  label: string;
  title: string;
  metrics: { label: string; value: string; status?: Status }[];
  note: string;
  handoff: string;
};

const esi = patients.esi;
const vital = (key: string) => vitals.find((v) => v.key === key)!;
const hb = fbcResults[0];
const wbc = fbcResults[1];
const claim = claimsBatch.claims.find((c) => c.patient === "esi")!;

const steps: Step[] = [
  {
    module: "triage",
    label: "Triage",
    title: "Vital signs and triage category",
    metrics: [
      { label: "Blood pressure", value: `${vital("bp").value} mmHg`, status: "alert" },
      { label: "Temperature", value: `${vital("temp").value} °C`, status: "alert" },
      { label: "Triage category", value: "Orange · very urgent", status: "alert" },
      { label: "NHIS", value: "Active", status: "ok" },
    ],
    note: triageRecord.chiefComplaint,
    handoff: "Vitals and the triage category are available to the doctor in Consulting Room 2.",
  },
  {
    module: "consultation",
    label: "Consultation",
    title: "Clinical notes and provisional diagnosis",
    metrics: [
      { label: "Clinician", value: staff.doctor.name },
      { label: "Provisional", value: `${consultation.diagnoses[0].icd10} · malaria`, status: "alert" },
      { label: "Requested", value: "FBC · RDT · film" },
      { label: "Also noted", value: `${consultation.diagnoses[1].icd10} · for review` },
    ],
    note: consultation.plan,
    handoff: "The lab request appears on the laboratory worklist.",
  },
  {
    module: "laboratory",
    label: "Laboratory",
    title: "Results entry and validation",
    metrics: [
      { label: "Lab no.", value: labRequest.labNo },
      { label: "Malaria RDT", value: "Positive", status: "alert" },
      { label: "Haemoglobin", value: `${hb.result} g/dL (L)`, status: "alert" },
      { label: "WBC", value: `${wbc.result} × 10⁹/L (H)`, status: "alert" },
    ],
    note: `${malariaRdt.result}. Validated by ${labRequest.performedBy}.`,
    handoff: "Validated results are released to the requesting doctor.",
  },
  {
    module: "pharmacy",
    label: "Pharmacy",
    title: "Dispensing against the prescription",
    metrics: [
      { label: "Medicine", value: `AL ${prescription.items[0].strength}` },
      { label: "Dosage", value: prescription.items[0].dosage },
      { label: "Batch / expiry", value: prescription.items[0].batch },
      { label: "Cover", value: "NHIS", status: "ok" },
    ],
    note: prescription.counselling,
    handoff: "Dispensed items are added to the patient's bill.",
  },
  {
    module: "claims",
    label: "Billing & claim",
    title: "NHIS and patient portions, then the claim",
    metrics: [
      { label: "NHIS portion", value: cedi(bill.totals.nhis), status: "ok" },
      { label: "Patient pays", value: cedi(bill.totals.patient) },
      { label: "Claim", value: claim.id },
      { label: "Claim status", value: "Ready for vetting" },
    ],
    note: `Invoice ${bill.invoiceNo}. The patient pays only for the folder replacement, which NHIS does not cover.`,
    handoff: `The claim joins the ${claimsBatch.month} batch for pre-vetting before submission.`,
  },
];

export function JourneyVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [inView, setInView] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [userChose, setUserChose] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const canPlay = !reduceMotion && !userChose;
  const playing = canPlay && inView && !paused && !held;

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setActive((i) => (i + 1) % steps.length), 4200);
    return () => window.clearTimeout(t);
  }, [playing, active]);

  const step = steps[active];
  const Icon = moduleIcons[step.module];

  return (
    <div
      ref={ref}
      className="w-full"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e: FocusEvent<HTMLDivElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      <div className="overflow-hidden rounded-2xl border border-charcoal-900/[0.12] bg-white shadow-lift">
        {/* Sample patient */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-mist/90 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="grid size-8 place-items-center rounded-full bg-accent-600 text-[12px] font-bold text-white">
              {esi.initials}
            </span>
            <div>
              <p className="text-[13px] font-bold text-ink sm:text-[14px]">
                {esi.name} <span className="font-normal text-muted">· {esi.age} yrs</span>
              </p>
              <p className="text-[11px] text-muted">Sample outpatient visit · NHIS {esi.nhisNo}</p>
            </div>
          </div>
          {canPlay ? (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[12px] font-semibold text-ink transition-colors hover:bg-cloud"
            >
              {paused ? <Play aria-hidden className="size-3" /> : <Pause aria-hidden className="size-3" />}
              {paused ? "Play" : "Pause"}
            </button>
          ) : null}
        </div>

        {/* Steps */}
        <ol aria-label="Steps in this sample visit" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line bg-cloud/50 p-1.5">
          {steps.map((s, i) => {
            const current = i === active;
            const done = i < active;
            return (
              <li key={s.module} className="min-w-[88px] flex-1">
                <button
                  type="button"
                  aria-current={current ? "step" : undefined}
                  onClick={() => {
                    setUserChose(true);
                    setActive(i);
                  }}
                  className={cn(
                    "flex min-h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-[12px] transition-colors duration-200",
                    current ? "bg-white font-bold text-accent-700 shadow-soft ring-1 ring-accent-200" : done ? "font-medium text-ink/80 hover:bg-white/60" : "font-medium text-muted hover:text-ink",
                  )}
                >
                  {done ? (
                    <CheckCircle2 aria-hidden className="size-3 shrink-0 text-success" />
                  ) : (
                    <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", current ? "bg-accent-600" : "bg-charcoal-300")} />
                  )}
                  {s.label}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="p-4 sm:p-5" aria-live={playing ? "off" : "polite"}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-accent-50 text-accent-700 ring-1 ring-accent-200/60">
                <Icon aria-hidden className="size-[18px]" />
              </span>
              <div>
                <p className="text-[14px] font-bold text-ink sm:text-[15px]">{step.label === "Billing & claim" ? "Accounts & Claims" : step.label}</p>
                <p className="text-[11.5px] text-muted">{step.title}</p>
              </div>
            </div>
            <span className="whitespace-nowrap rounded-full bg-accent-100/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-700">
              Step {active + 1} of {steps.length}
            </span>
          </div>

          <div className="mt-3.5 rounded-xl border border-line bg-mist/60 p-3 sm:p-3.5">
            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {step.metrics.map((m) => (
                <div key={m.label} className="rounded-lg border border-line/60 bg-white p-2">
                  <dt className="text-[9.5px] font-medium uppercase tracking-wider text-muted">{m.label}</dt>
                  <dd
                    className={cn(
                      "mt-0.5 text-[12px] font-bold tracking-tight sm:text-[12.5px]",
                      m.status === "alert" ? "text-signal-600" : m.status === "ok" ? "text-success" : "text-ink",
                    )}
                  >
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-2.5 flex items-start gap-2 rounded-lg border border-line/50 bg-white/70 p-2 text-[11.5px] leading-relaxed text-body">
              <FileText aria-hidden className="mt-0.5 size-3.5 shrink-0 text-muted" />
              {step.note}
            </p>
          </div>

          <p className="mt-3 flex items-start gap-2 rounded-xl border border-accent-200/70 bg-accent-50/90 p-2.5 text-[12px] text-accent-700 sm:p-3">
            <ArrowRight aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            <span>
              <span className="font-semibold">Next: </span>
              {step.handoff}
            </span>
          </p>
        </div>
      </div>
      <p className="mt-3 px-1 text-[12px] leading-relaxed text-muted">
        One sample visit. Each visit uses only the modules it needs: not every patient has lab tests or a prescription.
      </p>
    </div>
  );
}
