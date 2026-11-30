/**
 * Applify EMR demonstration: Triage module.
 * Recreated from mockup 01 (waiting queue → vital signs → Ghana Triage
 * Scale → chief complaint → route to consulting room).
 *
 * TriageFull    fixed desktop workspace inside AppShell (1440×900 canvas)
 * TriageCompact single-column layout for phones and narrow cards
 *
 * Both read the same data and the same demo state. Without `demo` they
 * render the initial state as a static preview.
 */

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  patients,
  triageQueue,
  triageRecord,
  triageScale,
  vitals,
  type Patient,
  type TriageCategory,
} from "../data";
import { initialDemoState, type DemoControls, type DemoState } from "../useApplifyDemo";
import {
  ActionBar,
  ActionButton,
  Field,
  FieldBox,
  NhisBadge,
  Panel,
  PanelHeader,
  PatientBanner,
  QueueItem,
  StatusPill,
  TriagePill,
  TriageScale,
  VitalsGrid,
  Worklist,
} from "../ui";

const CATEGORY_LABEL: Record<TriageCategory, string> = { red: "Red", orange: "Orange", yellow: "Yellow", green: "Green" };

/** Everything both layouts need, derived from the demo state (plain function, not a hook). */
function triageView(demo?: DemoControls) {
  const state: DemoState = demo?.state ?? initialDemoState;
  const index = state.selected.triage;
  const entry = triageQueue[index] ?? triageQueue[0];
  const patient: Patient = patients[entry.patient];
  /** Only the featured patient has a recorded triage; the others are still waiting. */
  const recorded = entry.patient === "esi";
  const sent = Boolean(state.done["triage:send"]);
  const drafted = Boolean(state.done["triage:draft"]);
  const category = recorded ? state.triageCategory : null;

  const queue = triageQueue.map((q, i) => {
    const p = patients[q.patient];
    const isFeatured = q.patient === "esi";
    const status = isFeatured ? (
      sent ? (
        <StatusPill tone="success">Sent to doctor</StatusPill>
      ) : (
        <TriagePill category={state.triageCategory}>{CATEGORY_LABEL[state.triageCategory]}</TriagePill>
      )
    ) : (
      <StatusPill tone={q.status.tone}>{q.status.label}</StatusPill>
    );
    return {
      key: q.ticket,
      ticket: q.ticket,
      name: p.name,
      meta: `${p.sex} · ${p.age} · ${p.cover}`,
      status,
      time: q.waiting,
      selected: i === index,
      onSelect: demo ? () => demo.dispatch({ type: "select", module: "triage", index: i }) : undefined,
    };
  });

  const shownVitals = recorded ? vitals : vitals.map((v) => ({ ...v, value: "", high: false }));

  const banner = (
    <PatientBanner
      patient={patient}
      details={[`Folder ${patient.folderNo}`, ...(patient.nhisNo ? [`NHIS ${patient.nhisNo}`] : [])]}
      badges={patient.cover === "NHIS" ? <NhisBadge expiry={patient.nhisExpiry} /> : <StatusPill tone="warning">Cash patient</StatusPill>}
    />
  );

  const actions = recorded ? (
    <>
      <ActionButton
        variant="secondary"
        done={drafted && !sent}
        disabled={!demo || sent}
        onClick={() => demo?.dispatch({ type: "complete", action: "triage:draft" })}
      >
        {drafted && !sent ? "Draft saved" : "Save draft"}
      </ActionButton>
      <ActionButton
        arrow
        done={sent}
        disabled={!demo || sent}
        onClick={() => demo?.dispatch({ type: "complete", action: "triage:send" })}
      >
        {sent ? "Sent to Consulting Room 2" : "Complete triage & send to doctor"}
      </ActionButton>
    </>
  ) : null;

  return {
    demo,
    patient,
    recorded,
    sent,
    category,
    queue,
    shownVitals,
    banner,
    actions,
    onCategory: demo && recorded && !sent ? (v: TriageCategory) => demo.dispatch({ type: "triageCategory", value: v }) : undefined,
    vitalsAside: recorded ? `Recorded ${triageRecord.recordedAt} by ${triageRecord.recordedBy}` : "Not yet recorded",
    complaint: recorded ? triageRecord.chiefComplaint : undefined,
    routeTo: recorded ? triageRecord.routeTo : undefined,
    allergies: recorded ? triageRecord.allergies : undefined,
  };
}

/** Desktop workspace, laid out after mockup 01. */
export function TriageFull({ demo }: { demo?: DemoControls }) {
  const v = triageView(demo);
  return (
    // grid-rows-1 + min-h-0 keep both columns inside the fixed canvas height.
    <div className="grid h-full grid-cols-[304px_1fr] grid-rows-1 gap-5">
      <Worklist title="Waiting queue" count={`${v.queue.length} patients`} label="Waiting queue (sample patients)" className="min-h-0">
        {v.queue.map((q) => (
          <QueueItem {...q} key={q.key} />
        ))}
      </Worklist>

      <div className="flex min-h-0 min-w-0 flex-col gap-3.5">
        {v.banner}

        <Panel className="px-5 pb-4 pt-3.5">
          <PanelHeader title="Vital signs" aside={v.vitalsAside} />
          <VitalsGrid vitals={v.shownVitals} className="mt-2.5" />
        </Panel>

        <Panel className="px-5 pb-4 pt-3.5">
          <PanelHeader title="Triage category (Ghana Triage Scale)" />
          <div className="mt-2.5">
            <TriageScale options={triageScale} value={v.category} onChange={v.onCategory} />
          </div>
        </Panel>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_340px] gap-3.5">
          <Panel className="flex flex-col px-5 pb-4 pt-3.5">
            <PanelHeader title="Chief complaint" />
            <FieldBox
              multiline
              value={v.complaint}
              placeholder="Not yet recorded"
              className="mt-2.5 flex-1"
            />
          </Panel>
          <Panel className="space-y-3 px-5 pb-4 pt-3.5">
            <PanelHeader title="Route to" />
            <RouteFields routeTo={v.routeTo} allergies={v.allergies} />
          </Panel>
        </div>

        <ActionBar note={v.recorded ? undefined : "Sample patient still waiting: vitals not yet recorded."}>{v.actions}</ActionBar>
      </div>
    </div>
  );
}

function RouteFields({ routeTo, allergies }: { routeTo?: string; allergies?: string }) {
  return (
    <>
      <Field
        label="Consulting room"
        value={
          routeTo ? (
            <span className="flex items-center justify-between gap-2">
              <span className="truncate">{routeTo}</span>
              <ChevronDown aria-hidden className="size-4 shrink-0 text-muted" />
            </span>
          ) : undefined
        }
        placeholder="Select consulting room"
      />
      <Field label="Allergies" value={allergies} placeholder="Not yet recorded" />
    </>
  );
}

/** Phone / narrow-card layout: same content, one column, touch-sized controls. */
export function TriageCompact({ demo }: { demo?: DemoControls }) {
  const v = triageView(demo);
  return (
    <>
      <Panel className="py-3">
        <PanelHeader title="Waiting queue" aside={`${v.queue.length} patients`} className="px-4" />
        <ul aria-label="Waiting queue (sample patients)" className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto px-4 pb-0.5">
          {v.queue.map((q) => {
            const content = (
              <>
                <span className="text-[11px] font-semibold text-accent-600">{q.ticket}</span>
                <span className="block max-w-[9.5rem] truncate text-[13px] font-semibold text-ink">{q.name}</span>
                <span className="mt-1 block">{q.status}</span>
              </>
            );
            const classes = cn(
              "flex min-h-11 flex-col items-start rounded-xl border px-3 py-2 text-left",
              q.selected ? "border-accent-300 bg-accent-50/80" : "border-line bg-white",
            );
            return (
              <li key={q.key} className="shrink-0">
                {q.onSelect ? (
                  <button type="button" aria-pressed={q.selected} onClick={q.onSelect} className={classes}>
                    {content}
                  </button>
                ) : (
                  <div className={classes}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Panel>

      <PatientBanner
        patient={v.patient}
        size="md"
        details={v.patient.nhisNo ? [`NHIS ${v.patient.nhisNo}`] : [`Folder ${v.patient.folderNo}`]}
        badges={v.patient.cover === "NHIS" ? <NhisBadge /> : <StatusPill tone="warning">Cash patient</StatusPill>}
      />

      <Panel className="p-4">
        <PanelHeader title="Vital signs" />
        <p className="mt-1 text-[11.5px] text-muted">{v.vitalsAside}</p>
        <VitalsGrid vitals={v.shownVitals} columns={2} className="mt-3" />
      </Panel>

      <Panel className="p-4">
        <PanelHeader title="Triage category" />
        <p className="mt-1 text-[11.5px] text-muted">Ghana Triage Scale</p>
        <div className="mt-3">
          <TriageScale options={triageScale} value={v.category} onChange={v.onCategory} columns={2} />
        </div>
      </Panel>

      <Panel className="p-4">
        <PanelHeader title="Chief complaint" />
        <FieldBox multiline value={v.complaint} placeholder="Not yet recorded" className="mt-3" />
      </Panel>

      <Panel className="space-y-4 p-4">
        <PanelHeader title="Route to" />
        <RouteFields routeTo={v.routeTo} allergies={v.allergies} />
      </Panel>

      {v.actions ? (
        <div className="flex flex-col-reverse gap-2 [&>button]:h-11 [&>button]:w-full">{v.actions}</div>
      ) : (
        <p className="px-1 text-[12px] text-muted">Sample patient still waiting: vitals not yet recorded.</p>
      )}
    </>
  );
}
