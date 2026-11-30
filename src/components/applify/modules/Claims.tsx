/**
 * Applify EMR demonstration: Claims module.
 * Recreated from mockup 06 (monthly NHIS claims batch → pre-vetting →
 * export and submission; batch progress and top rejection reasons).
 *
 * ClaimsFull    fixed desktop workspace inside AppShell
 * ClaimsCompact single-column layout for phones and narrow cards
 *
 * Pre-vetting, XML export and submission are simulated controls only. They
 * change this page's demo state; no file is generated and nothing is sent
 * to NHIA or any other system.
 */

import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  batchProgress,
  cedi,
  claimStatusTone,
  claimsBatch,
  claimsStats,
  patients,
  rejectionReasons,
  type ClaimStatus,
  type Patient,
  type PatientKey,
} from "../data";
import { initialDemoState, type DemoControls, type DemoState } from "../useApplifyDemo";
import { ActionBar, ActionButton, DataTable, Panel, PanelHeader, ProgressList, RowCheckbox, StatCard, StatusPill } from "../ui";

type Claim = (typeof claimsBatch.claims)[number] & { shownStatus: ClaimStatus; checked: boolean };

const nhisNo = (k: PatientKey) => (patients[k] as Patient).nhisNo;
const initialSelection = claimsBatch.claims.filter((c) => c.selected).map((c) => c.id);

function claimsView(demo?: DemoControls) {
  const state: DemoState = demo?.state ?? initialDemoState;
  const submitted = Boolean(state.done["claims:submit"]);
  const vetted = Boolean(state.done["claims:vet"]);
  const exported = Boolean(state.done["claims:export"]);
  const selection = state.claimSelection;

  const rows: Claim[] = claimsBatch.claims.map((c) => {
    const checked = selection.includes(c.id);
    return { ...c, checked, shownStatus: submitted && checked ? "Submitted" : c.status };
  });

  const unchanged = selection.length === initialSelection.length && initialSelection.every((id) => selection.includes(id));
  const selectedTotal = rows.filter((r) => r.checked).reduce((s, r) => s + r.amount, 0);
  const note = submitted ? (
    <>
      <span className="font-semibold text-ink">{selection.length}</span> claims marked as submitted · simulated, nothing was sent
    </>
  ) : unchanged ? (
    <>
      <span className="font-semibold text-ink">{claimsBatch.readyCount}</span> claims ready · {claimsBatch.selectedTotal} selected for submission
    </>
  ) : (
    <>
      <span className="font-semibold text-ink">{selection.length}</span> of {rows.length} claims on this page selected · {cedi(selectedTotal)}
    </>
  );

  const toggle = (id: string) => (demo && !submitted ? () => demo.dispatch({ type: "toggleClaim", id }) : undefined);
  const nothingSelected = selection.length === 0;

  const actions = (
    <>
      <ActionButton variant="secondary" done={vetted} disabled={!demo || vetted || submitted} onClick={() => demo?.dispatch({ type: "complete", action: "claims:vet" })}>
        {vetted ? "Pre-vetting check run" : "Run pre-vetting check"}
      </ActionButton>
      <ActionButton
        variant="secondary"
        done={exported}
        disabled={!demo || exported}
        onClick={() => demo?.dispatch({ type: "complete", action: "claims:export" })}
        title="Simulated: no file is generated"
      >
        {exported ? "Export simulated" : "Export XML"}
      </ActionButton>
      <ActionButton
        arrow
        done={submitted}
        disabled={!demo || submitted || nothingSelected}
        onClick={() => demo?.dispatch({ type: "complete", action: "claims:submit" })}
        title="Simulated: nothing is sent to NHIA"
      >
        {submitted ? "Batch submitted (simulated)" : "Submit batch to NHIA"}
      </ActionButton>
    </>
  );

  return { rows, note, toggle, actions };
}

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

/** Display-only filter controls, as in the mockup. */
function Filters() {
  const box = "flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-[13px]";
  return (
    <div className="grid grid-cols-[170px_170px_1fr] gap-3">
      <span className={cn(box, "justify-between text-ink")}>
        All statuses <ChevronDown aria-hidden className="size-4 text-muted" />
      </span>
      <span className={cn(box, "justify-between text-ink")}>
        OPD · IPD · All <ChevronDown aria-hidden className="size-4 text-muted" />
      </span>
      <span className={cn(box, "text-subtle")}>
        <Search aria-hidden className="size-4" />
        Filter by patient, NHIS no. or G-DRG
      </span>
    </div>
  );
}

function ClaimsTable({ v }: { v: ReturnType<typeof claimsView> }) {
  return (
    <DataTable<Claim>
      caption={`Claims batch, ${claimsBatch.month} (fictional)`}
      rowKey={(c) => c.id}
      rows={v.rows}
      rowClassName={(c) => (c.checked ? "bg-accent-50/60" : undefined)}
      className="[&_td]:py-[9px]"
      columns={[
        {
          key: "sel",
          header: <span className="sr-only">Selected</span>,
          cell: (c) => <RowCheckbox checked={c.checked} onChange={v.toggle(c.id)} label={`Select claim ${c.id}`} />,
          className: "w-[44px]",
        },
        { key: "id", header: "Claim ID", cell: (c) => <span className="font-semibold">{c.id}</span>, className: "w-[160px]" },
        { key: "p", header: "Patient", cell: (c) => patients[c.patient].name },
        { key: "n", header: "NHIS No.", cell: (c) => nhisNo(c.patient), className: "w-[120px]" },
        { key: "g", header: "G-DRG", cell: (c) => c.gdrg, className: "w-[96px]" },
        { key: "a", header: "Amount", cell: (c) => cedi(c.amount), className: "w-[116px]" },
        { key: "s", header: "Status", cell: (c) => <StatusPill tone={claimStatusTone[c.shownStatus]}>{c.shownStatus}</StatusPill>, className: "w-[100px]" },
      ]}
    />
  );
}

function ClaimsList({ v }: { v: ReturnType<typeof claimsView> }) {
  return (
    <ul className="divide-y divide-line">
      {v.rows.map((c) => (
        <li key={c.id} className={cn("flex items-start gap-3 px-1 py-3", c.checked && "bg-accent-50/60")}>
          <span className="grid size-6 shrink-0 place-items-center pt-0.5">
            <RowCheckbox checked={c.checked} onChange={v.toggle(c.id)} label={`Select claim ${c.id}`} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-ink">{c.id}</span>
            <span className="block text-[12.5px] text-ink">{patients[c.patient].name}</span>
            <span className="block text-[11.5px] text-muted">
              NHIS {nhisNo(c.patient)} · {c.gdrg}
            </span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-[12.5px] font-semibold tabular-nums text-ink">{cedi(c.amount)}</span>
            <StatusPill tone={claimStatusTone[c.shownStatus]}>{c.shownStatus}</StatusPill>
          </span>
        </li>
      ))}
    </ul>
  );
}

function RejectionReasons() {
  return (
    <ul className="space-y-2">
      {rejectionReasons.map((r) => (
        <li key={r.reason} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2.5">
          <span className="min-w-0">
            <span className="block text-[12.5px] font-semibold leading-snug text-ink">{r.reason}</span>
            <span className="block text-[11px] text-muted">{r.detail}</span>
          </span>
          <span className="text-[14px] font-semibold tabular-nums text-signal-600">{r.count}</span>
        </li>
      ))}
    </ul>
  );
}

const stats = claimsStats.map((s, i) => (
  <StatCard key={s.label} label={s.label} value={s.value} note={s.note} accent={(["accent", "accent", "success", "danger"] as const)[i]} />
));

/* ------------------------------------------------------------------ */
/* Layouts                                                             */
/* ------------------------------------------------------------------ */

export function ClaimsFull({ demo }: { demo?: DemoControls }) {
  const v = claimsView(demo);
  return (
    <div className="grid h-full grid-cols-[1fr_292px] grid-rows-1 gap-5">
      <div className="flex min-h-0 min-w-0 flex-col gap-4">
        <div className="grid grid-cols-4 gap-3.5">{stats}</div>
        <Panel className="min-h-0 flex-1 overflow-hidden px-4 pb-4 pt-3.5">
          <PanelHeader title={`Claims batch — ${claimsBatch.month}`} aside={`Deadline for submission: ${claimsBatch.deadline}`} className="px-1" />
          <div className="mt-3">
            <Filters />
          </div>
          <div className="mt-3">
            <ClaimsTable v={v} />
          </div>
        </Panel>
        <ActionBar note={v.note}>{v.actions}</ActionBar>
      </div>

      <div className="flex min-h-0 flex-col gap-3.5">
        <Panel className="px-4 pb-4 pt-3.5">
          <PanelHeader title="Batch progress" />
          <div className="mt-3">
            <ProgressList rows={batchProgress} />
          </div>
        </Panel>
        <Panel className="min-h-0 flex-1 overflow-hidden px-3.5 pb-3.5 pt-3.5">
          <PanelHeader title="Top rejection reasons" className="px-0.5" />
          <div className="mt-2.5">
            <RejectionReasons />
          </div>
        </Panel>
      </div>
    </div>
  );
}

export function ClaimsCompact({ demo }: { demo?: DemoControls }) {
  const v = claimsView(demo);
  return (
    <>
      <div className="grid grid-cols-2 gap-3 [&_p:nth-child(3)]:text-[20px]">{stats}</div>

      <Panel className="px-3 pb-2 pt-4">
        <div className="px-1">
          <PanelHeader title={`Claims batch — ${claimsBatch.month}`} />
          <p className="mt-1 text-[11.5px] font-medium text-accent-600">Deadline for submission: {claimsBatch.deadline}</p>
        </div>
        <div className="mt-2">
          <ClaimsList v={v} />
        </div>
      </Panel>

      <p className="px-1 text-[12px] text-muted">{v.note}</p>
      <div className="flex flex-col-reverse gap-2 [&>button]:h-11 [&>button]:w-full">{v.actions}</div>

      <Panel className="p-4">
        <PanelHeader title="Batch progress" />
        <div className="mt-3">
          <ProgressList rows={batchProgress} />
        </div>
      </Panel>

      <Panel className="p-4">
        <PanelHeader title="Top rejection reasons" />
        <div className="mt-3">
          <RejectionReasons />
        </div>
      </Panel>
    </>
  );
}
