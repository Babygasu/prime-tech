/**
 * Applify EMR demonstration: Laboratory module.
 * Recreated from mockup 03 (lab worklist → result entry with reference
 * ranges and H/L flags → malaria RDT and comment → validate & release).
 *
 * LaboratoryFull    fixed desktop workspace inside AppShell
 * LaboratoryCompact single-column layout for phones and narrow cards
 */

import { cn } from "@/lib/cn";
import { fbcResults, labComment, labRequest, labStats, labWorklist, malariaRdt, patients, type LabFlag, type Patient } from "../data";
import { initialDemoState, type DemoControls, type DemoState } from "../useApplifyDemo";
import {
  ActionBar,
  ActionButton,
  DataTable,
  FieldBox,
  FieldLabel,
  NhisBadge,
  NotInDemo,
  Panel,
  PatientBanner,
  QueueChips,
  QueueItem,
  StatCard,
  StatusPill,
  TabBar,
  Worklist,
} from "../ui";

const TAB_ID = "applify-lab";
type Tab = (typeof labRequest.tabs)[number];
type FbcRow = (typeof fbcResults)[number];

const flagText: Record<"H" | "L", string> = { H: "H ↑", L: "L ↓" };
const flagLabel: Record<"H" | "L", string> = { H: "above reference range", L: "below reference range" };
/** Low values in navy, high values in red, as in the mockup. */
const flagColour = (f: LabFlag) => (f === "H" ? "text-signal-600" : f === "L" ? "text-accent-600" : "text-ink");

function laboratoryView(demo?: DemoControls) {
  const state: DemoState = demo?.state ?? initialDemoState;
  const index = state.selected.laboratory;
  const entry = labWorklist[index] ?? labWorklist[0];
  const patient: Patient = patients[entry.patient];
  /** Only the featured request has results entered in this demonstration. */
  const featured = entry.patient === "esi";
  const released = Boolean(state.done["lab:release"]);
  const saved = Boolean(state.done["lab:save"]);

  const items = labWorklist.map((l, i) => {
    const p = patients[l.patient];
    const status = l.patient === "esi" && released ? { label: "Validated", tone: "success" as const } : l.status;
    return {
      key: l.ticket,
      ticket: l.ticket,
      name: p.name,
      meta: l.tests,
      status: <StatusPill tone={status.tone}>{status.label}</StatusPill>,
      time: l.time,
      selected: i === index,
      onSelect: demo ? () => demo.dispatch({ type: "select", module: "laboratory", index: i }) : undefined,
    };
  });

  const stats = {
    pending: labStats.pending - (released ? 1 : 0),
    validated: labStats.validated + (released ? 1 : 0),
  };

  const banner = (compact?: boolean) => (
    <PatientBanner
      patient={patient}
      size={compact ? "md" : "lg"}
      details={
        featured
          ? compact
            ? [`Lab No. ${labRequest.labNo}`]
            : [`Lab No. ${labRequest.labNo}`, `Requested by ${labRequest.requestedBy} · ${labRequest.requestedAt}`]
          : [entry.tests]
      }
      badges={patient.cover === "NHIS" ? <NhisBadge expiry={compact ? undefined : patient.nhisExpiry} /> : <StatusPill tone="warning">Cash patient</StatusPill>}
    />
  );

  const actions = featured ? (
    <>
      <ActionButton
        variant="secondary"
        done={saved && !released}
        disabled={!demo || released}
        onClick={() => demo?.dispatch({ type: "complete", action: "lab:save" })}
      >
        {saved && !released ? "Results saved" : "Save results"}
      </ActionButton>
      <ActionButton arrow done={released} disabled={!demo || released} onClick={() => demo?.dispatch({ type: "complete", action: "lab:release" })}>
        {released ? "Released to Dr. E. Ansong" : "Validate & release to doctor"}
      </ActionButton>
    </>
  ) : null;

  return {
    entry,
    featured,
    released,
    items,
    stats,
    banner,
    actions,
    tab: state.labTab,
    onTab: demo ? (t: Tab) => demo.dispatch({ type: "labTab", value: t }) : undefined,
    footnote: `Analyser: ${labRequest.analyser} · Performed by ${labRequest.performedBy}`,
  };
}

/* ------------------------------------------------------------------ */
/* Results                                                             */
/* ------------------------------------------------------------------ */

function ResultBox({ row, compact }: { row: FbcRow; compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-line bg-white px-2.5 font-semibold tabular-nums",
        compact ? "h-8 min-w-14 text-[13.5px]" : "h-[30px] w-[108px] text-[13.5px]",
        flagColour(row.flag),
      )}
    >
      {row.result}
    </span>
  );
}

function Flag({ flag }: { flag: LabFlag }) {
  if (!flag) return <span className="text-subtle">—</span>;
  return (
    <span className={cn("font-semibold", flagColour(flag))}>
      <span aria-hidden>{flagText[flag]}</span>
      <span className="sr-only">{flagLabel[flag]}</span>
    </span>
  );
}

function FbcTable() {
  return (
    <DataTable<FbcRow>
      caption="Full blood count results (fictional)"
      rowKey={(r) => r.parameter}
      rows={fbcResults}
      className="[&_td]:py-[5px]"
      columns={[
        { key: "p", header: "Parameter", cell: (r) => r.parameter },
        { key: "r", header: "Result", cell: (r) => <ResultBox row={r} />, className: "w-[150px]" },
        { key: "u", header: "Unit", cell: (r) => <span className="text-muted">{r.unit}</span>, className: "w-[110px]" },
        { key: "range", header: "Reference range", cell: (r) => <span className="text-muted">{r.range}</span>, className: "w-[150px]" },
        { key: "f", header: "Flag", cell: (r) => <Flag flag={r.flag} />, className: "w-[70px]" },
      ]}
    />
  );
}

function FbcList() {
  return (
    <ul className="divide-y divide-line">
      {fbcResults.map((r) => (
        <li key={r.parameter} className="flex items-center gap-3 py-2">
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] text-ink">{r.parameter}</span>
            <span className="block text-[11.5px] text-muted">
              {r.range} {r.unit}
            </span>
          </span>
          <ResultBox row={r} compact />
          <span className="w-9 text-right text-[12.5px]">
            <Flag flag={r.flag} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function RdtAndComment({ compact }: { compact?: boolean }) {
  return (
    <div className={cn("grid gap-3.5", compact ? "grid-cols-1" : "grid-cols-2")}>
      <div>
        <FieldLabel>Malaria RDT</FieldLabel>
        <div
          className={cn(
            "mt-1.5 flex h-10 items-center rounded-lg border px-3 text-[13.5px] font-semibold",
            malariaRdt.positive ? "border-signal-400 bg-signal-50 text-signal-600" : "border-line bg-white text-ink",
          )}
        >
          {malariaRdt.result}
        </div>
      </div>
      <div>
        <FieldLabel>Comment</FieldLabel>
        <FieldBox className="mt-1.5" value={labComment} />
      </div>
    </div>
  );
}

function TabContent({ tab, compact }: { tab: Tab; compact?: boolean }) {
  switch (tab) {
    case "Full blood count":
      return (
        <div className="space-y-4">
          {compact ? <FbcList /> : <FbcTable />}
          <RdtAndComment compact={compact} />
        </div>
      );
    case "Malaria RDT":
      return (
        <div className="space-y-3">
          <p className="text-[12.5px] text-muted">Sample collected {labRequest.sampleCollectedAt}</p>
          <RdtAndComment compact={compact} />
        </div>
      );
    case "Blood film":
      return <NotInDemo>Blood film result not yet entered.</NotInDemo>;
  }
}

/* ------------------------------------------------------------------ */
/* Layouts                                                             */
/* ------------------------------------------------------------------ */

export function LaboratoryFull({ demo }: { demo?: DemoControls }) {
  const v = laboratoryView(demo);
  return (
    <div className="grid h-full grid-cols-[316px_1fr] grid-rows-1 gap-5">
      <div className="flex min-h-0 flex-col gap-3.5">
        <div className="grid grid-cols-2 gap-3.5">
          <StatCard label="Pending" value={String(v.stats.pending)} accent="warning" />
          <StatCard label="Validated" value={String(v.stats.validated)} accent="success" />
        </div>
        <Worklist title="Lab worklist" count="19 patients" label="Lab worklist (sample patients)" className="min-h-0 flex-1">
          {v.items.map((q) => (
            <QueueItem {...q} key={q.key} />
          ))}
        </Worklist>
      </div>

      <div className="flex min-h-0 min-w-0 flex-col gap-3.5">
        {v.banner()}
        <Panel className="min-h-0 flex-1 overflow-hidden px-5 pb-4 pt-2">
          {v.featured ? (
            <>
              <TabBar tabs={labRequest.tabs} value={v.tab} onChange={v.onTab} label="Requested tests" idPrefix={TAB_ID} />
              <div role="tabpanel" aria-labelledby={`${TAB_ID}-tab-${labRequest.tabs.indexOf(v.tab)}`} className="pt-3">
                <TabContent tab={v.tab} />
              </div>
            </>
          ) : (
            <NotInDemo className="mt-2 h-[calc(100%-0.5rem)]">
              Sample request ({v.entry.tests}). Result entry for this patient is not part of the demonstration.
            </NotInDemo>
          )}
        </Panel>
        <ActionBar note={v.featured ? v.footnote : undefined}>{v.actions}</ActionBar>
      </div>
    </div>
  );
}

export function LaboratoryCompact({ demo }: { demo?: DemoControls }) {
  const v = laboratoryView(demo);
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Pending" value={String(v.stats.pending)} accent="warning" />
        <StatCard label="Validated" value={String(v.stats.validated)} accent="success" />
      </div>

      <QueueChips title="Lab worklist" count="19 patients" label="Lab worklist (sample patients)" items={v.items} />

      {v.banner(true)}

      <Panel className="px-4 pb-4 pt-1">
        {v.featured ? (
          <>
            <TabBar tabs={labRequest.tabs} value={v.tab} onChange={v.onTab} label="Requested tests" idPrefix={`${TAB_ID}-c`} className="no-scrollbar" />
            <div role="tabpanel" aria-labelledby={`${TAB_ID}-c-tab-${labRequest.tabs.indexOf(v.tab)}`} className="pt-3">
              <TabContent tab={v.tab} compact />
            </div>
          </>
        ) : (
          <NotInDemo className="mt-3">Result entry for this sample patient is not part of the demonstration.</NotInDemo>
        )}
      </Panel>

      {v.actions ? (
        <>
          <p className="px-1 text-[11.5px] text-muted">{v.footnote}</p>
          <div className="flex flex-col-reverse gap-2 [&>button]:h-11 [&>button]:w-full">{v.actions}</div>
        </>
      ) : null}
    </>
  );
}
