/**
 * Applify EMR demonstration: Consultation module.
 * Recreated from mockup 02 (patient banner → SOAP clinical notes with
 * ICD-10 / G-DRG diagnoses → prescription; vitals, lab results and past
 * visits alongside).
 *
 * ConsultationFull    fixed desktop workspace inside AppShell
 * ConsultationCompact single-column layout for phones and narrow cards
 */

import {
  consultation,
  consultationTabs,
  fbcResults,
  labRequest,
  malariaRdt,
  patients,
  prescription,
  triageRecord,
  vitals,
  type TriageCategory,
} from "../data";
import { initialDemoState, type DemoControls, type DemoState } from "../useApplifyDemo";
import {
  ActionBar,
  ActionButton,
  DataTable,
  FieldBox,
  FieldLabel,
  KeyValueList,
  NhisBadge,
  NotInDemo,
  Panel,
  PanelHeader,
  PatientBanner,
  StatusPill,
  TabBar,
  TriagePill,
} from "../ui";
import { cn } from "@/lib/cn";

const CATEGORY_LABEL: Record<TriageCategory, string> = { red: "Red", orange: "Orange", yellow: "Yellow", green: "Green" };
const VITAL_KEYS = ["bp", "temp", "pulse", "spo2", "bmi"];
const TAB_ID = "applify-consult";

type Tab = (typeof consultationTabs)[number];
type Diagnosis = (typeof consultation.diagnoses)[number];
type RxItem = (typeof prescription.items)[number];

function consultationView(demo?: DemoControls) {
  const state: DemoState = demo?.state ?? initialDemoState;
  const patient = patients.esi;
  const signed = Boolean(state.done["consult:sign"]);
  const saved = Boolean(state.done["consult:notes"]);
  /** Cross-module continuity: results appear here once the laboratory releases them. */
  const released = Boolean(state.done["lab:release"]);
  const flagged = fbcResults.filter((r) => r.flag).length;

  const labs = [
    {
      key: "rdt",
      name: "Malaria RDT",
      detail: released ? malariaRdt.result : `Sample collected ${labRequest.sampleCollectedAt}`,
      status: released ? <StatusPill tone="danger">Positive</StatusPill> : <StatusPill tone="warning">In progress</StatusPill>,
    },
    {
      key: "fbc",
      name: "Full blood count",
      detail: released ? `Validated · ${flagged} values flagged` : `Sample collected ${labRequest.sampleCollectedAt}`,
      status: released ? <StatusPill tone="success">Validated</StatusPill> : <StatusPill tone="warning">In progress</StatusPill>,
    },
  ];

  const vitalRows = vitals
    .filter((v) => VITAL_KEYS.includes(v.key))
    .map((v) => ({
      label: v.short,
      value: v.key === "bmi" ? v.value : `${v.value.replace(" / ", "/")} ${v.unit}`,
      tone: v.high ? ("danger" as const) : undefined,
    }));

  const badges = (
    <>
      <TriagePill category={state.triageCategory}>Triage: {CATEGORY_LABEL[state.triageCategory]}</TriagePill>
      <NhisBadge expiry={patient.nhisExpiry} />
    </>
  );

  const onTab = demo && !signed ? (t: Tab) => demo.dispatch({ type: "consultTab", value: t }) : undefined;

  const actions = (
    <>
      <ActionButton variant="secondary" disabled={!demo || signed} onClick={() => demo?.dispatch({ type: "consultTab", value: "Investigations" })}>
        Request labs
      </ActionButton>
      <ActionButton
        variant="secondary"
        done={saved && !signed}
        disabled={!demo || signed}
        onClick={() => demo?.dispatch({ type: "complete", action: "consult:notes" })}
      >
        {saved && !signed ? "Notes saved" : "Save notes"}
      </ActionButton>
      <ActionButton arrow done={signed} disabled={!demo || signed} onClick={() => demo?.dispatch({ type: "complete", action: "consult:sign" })}>
        {signed ? "Encounter signed & closed" : "Sign & close encounter"}
      </ActionButton>
    </>
  );

  return { state, patient, signed, released, labs, vitalRows, badges, onTab, actions, tab: state.consultTab };
}

/* ------------------------------------------------------------------ */
/* Tab content (shared by both layouts)                                */
/* ------------------------------------------------------------------ */

function NoteBox({ label, text, className }: { label: string; text: string; className?: string }) {
  return (
    <div className={className}>
      <FieldLabel>{label}</FieldLabel>
      <FieldBox multiline value={text} className="mt-1.5 min-h-[84px]" />
    </div>
  );
}

function DiagnosisTable({ compact }: { compact?: boolean }) {
  if (compact) {
    return (
      <ul className="divide-y divide-line rounded-xl border border-line">
        {consultation.diagnoses.map((d) => (
          <li key={d.icd10} className="flex items-start gap-3 px-3 py-2.5">
            <span className="w-9 shrink-0 text-[13px] font-semibold text-ink">{d.icd10}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] leading-snug text-ink">{d.name}</span>
              <span className="mt-0.5 block text-[11.5px] text-muted">G-DRG {d.gdrg}</span>
            </span>
            <StatusPill tone={d.type.tone}>{d.type.label}</StatusPill>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <DataTable<Diagnosis>
      caption="Diagnoses with ICD-10 and G-DRG codes (fictional)"
      rowKey={(d) => d.icd10}
      rows={consultation.diagnoses}
      columns={[
        { key: "icd", header: "ICD-10", cell: (d) => <span className="font-semibold">{d.icd10}</span>, className: "w-[90px]" },
        { key: "name", header: "Diagnosis", cell: (d) => d.name },
        { key: "gdrg", header: "G-DRG", cell: (d) => d.gdrg, className: "w-[120px]" },
        { key: "type", header: "Type", cell: (d) => <StatusPill tone={d.type.tone}>{d.type.label}</StatusPill>, className: "w-[120px]" },
      ]}
    />
  );
}

function PrescriptionLines() {
  return (
    <ul className="divide-y divide-line border-b border-line">
      {prescription.items.map((i) => (
        <li key={i.medicine} className="flex items-baseline justify-between gap-3 px-1 py-2.5 text-[13px]">
          <span className="text-ink">
            {i.medicine} {i.strength}
          </span>
          <span className="shrink-0 text-[12px] text-muted">{i.dosage}</span>
        </li>
      ))}
    </ul>
  );
}

function ClinicalNotes({ compact }: { compact?: boolean }) {
  return (
    <div className="space-y-3.5">
      <div className={cn("grid gap-3.5", compact ? "grid-cols-1" : "grid-cols-2")}>
        <NoteBox label="Presenting complaint (S)" text={consultation.presentingComplaint} />
        <NoteBox label="Examination (O)" text={consultation.examination} />
      </div>
      <div>
        <FieldLabel className="mb-1.5">Diagnosis (A)</FieldLabel>
        <DiagnosisTable compact={compact} />
      </div>
      <div className={cn("grid gap-3.5", compact ? "grid-cols-1" : "grid-cols-2")}>
        <NoteBox label="Plan (P)" text={consultation.plan} />
        <div>
          <FieldLabel>Prescription</FieldLabel>
          <div className="mt-0.5">
            <PrescriptionLines />
          </div>
        </div>
      </div>
    </div>
  );
}

function History({ compact }: { compact?: boolean }) {
  return (
    <div className={cn("grid gap-4", compact ? "grid-cols-1" : "grid-cols-[1fr_300px]")}>
      <div>
        <FieldLabel className="mb-1.5">Previous encounters</FieldLabel>
        <PastVisits />
      </div>
      <div className="space-y-3">
        <div>
          <FieldLabel>Allergies</FieldLabel>
          <FieldBox className="mt-1.5" value={triageRecord.allergies} />
        </div>
        <div>
          <FieldLabel>Recorded at triage</FieldLabel>
          <FieldBox className="mt-1.5" value={`${triageRecord.recordedAt} · ${triageRecord.recordedBy}`} />
        </div>
      </div>
    </div>
  );
}

function Investigations({ released }: { released: boolean }) {
  const rows = labRequest.tabs.map((t) => {
    const film = t === "Blood film";
    return {
      key: t,
      test: t,
      status: film ? (
        <StatusPill tone="accent">Requested</StatusPill>
      ) : released ? (
        <StatusPill tone="success">Validated</StatusPill>
      ) : (
        <StatusPill tone="warning">In progress</StatusPill>
      ),
    };
  });
  return (
    <div className="space-y-3">
      <p className="text-[12.5px] text-muted">
        Request {labRequest.labNo} · {labRequest.requestedBy} · {labRequest.requestedAt}
      </p>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {rows.map((r) => (
          <li key={r.key} className="flex items-center justify-between gap-3 px-4 py-3 text-[13.5px] text-ink">
            {r.test}
            {r.status}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PrescriptionTab({ compact }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="space-y-3">
        <p className="text-[12.5px] text-muted">
          {prescription.rxNo} · {prescription.prescribedAt}
        </p>
        <PrescriptionLines />
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <p className="text-[12.5px] text-muted">
        {prescription.rxNo} · prescribed {prescription.prescribedAt}
      </p>
      <DataTable<RxItem>
        caption="Prescription (fictional)"
        rowKey={(i) => i.medicine}
        rows={prescription.items}
        columns={[
          { key: "m", header: "Medicine", cell: (i) => <span className="font-semibold">{`${i.medicine} ${i.strength}`}</span> },
          { key: "d", header: "Dosage", cell: (i) => i.dosage },
          { key: "q", header: "Qty", cell: (i) => i.qty, align: "right", className: "w-[70px]" },
          { key: "c", header: "Cover", cell: (i) => <StatusPill tone="success">{i.cover}</StatusPill>, className: "w-[100px]" },
        ]}
      />
    </div>
  );
}

function TabContent({ tab, released, compact }: { tab: Tab; released: boolean; compact?: boolean }) {
  switch (tab) {
    case "Clinical notes":
      return <ClinicalNotes compact={compact} />;
    case "History":
      return <History compact={compact} />;
    case "Diagnosis":
      return <DiagnosisTable compact={compact} />;
    case "Investigations":
      return <Investigations released={released} />;
    case "Prescription":
      return <PrescriptionTab compact={compact} />;
    case "Referral":
      return <NotInDemo>No referral recorded for this encounter.</NotInDemo>;
  }
}

function TabPanel({ tab, released, compact }: { tab: Tab; released: boolean; compact?: boolean }) {
  const i = consultationTabs.indexOf(tab);
  return (
    <div role="tabpanel" aria-labelledby={`${TAB_ID}-tab-${i}`} className="pt-4">
      <TabContent tab={tab} released={released} compact={compact} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Side panels                                                         */
/* ------------------------------------------------------------------ */

function PastVisits() {
  return (
    <ul className="space-y-2">
      {consultation.pastVisits.map((v) => (
        <li key={v.date} className="rounded-xl border border-line px-3.5 py-2.5">
          <p className="text-[13px] font-semibold text-ink">
            {v.date} · {v.type}
          </p>
          <p className="mt-0.5 text-[11.5px] text-muted">{v.note}</p>
        </li>
      ))}
    </ul>
  );
}

function LabResults({ labs }: { labs: ReturnType<typeof consultationView>["labs"] }) {
  return (
    <ul className="space-y-2">
      {labs.map((l) => (
        <li key={l.key} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-2.5">
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold text-ink">{l.name}</span>
            <span className="block text-[11.5px] text-muted">{l.detail}</span>
          </span>
          {l.status}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Layouts                                                             */
/* ------------------------------------------------------------------ */

export function ConsultationFull({ demo }: { demo?: DemoControls }) {
  const v = consultationView(demo);
  return (
    <div className="grid h-full grid-cols-[1fr_292px] grid-rows-1 gap-5">
      <div className="flex min-h-0 min-w-0 flex-col gap-3.5">
        <PatientBanner
          patient={v.patient}
          details={[`Folder ${v.patient.folderNo}`, `NHIS ${v.patient.nhisNo}`]}
          badges={v.badges}
        />
        <Panel className="min-h-0 flex-1 overflow-hidden px-5 pb-4 pt-2">
          <TabBar tabs={consultationTabs} value={v.tab} onChange={v.onTab} label="Consultation record" idPrefix={TAB_ID} />
          <TabPanel tab={v.tab} released={v.released} />
        </Panel>
        <ActionBar>{v.actions}</ActionBar>
      </div>

      <div className="flex min-h-0 flex-col gap-3.5">
        <Panel className="px-4 pb-1.5 pt-3.5">
          <PanelHeader title="Today's vitals" />
          <KeyValueList rows={v.vitalRows} className="mt-1 [&>div]:py-[7px]" />
        </Panel>
        <Panel className="px-4 pb-4 pt-3.5">
          <PanelHeader title="Lab results" aside={v.released ? "Released" : "Live"} />
          <div className="mt-2.5">
            <LabResults labs={v.labs} />
          </div>
        </Panel>
        <Panel className="min-h-0 flex-1 overflow-hidden px-4 pb-4 pt-3.5">
          <PanelHeader title="Past visits" />
          <div className="mt-2.5">
            <PastVisits />
          </div>
        </Panel>
      </div>
    </div>
  );
}

export function ConsultationCompact({ demo }: { demo?: DemoControls }) {
  const v = consultationView(demo);
  return (
    <>
      <PatientBanner patient={v.patient} size="md" details={[`NHIS ${v.patient.nhisNo}`]} badges={v.badges} />

      <Panel className="p-4">
        <PanelHeader title="Today's vitals" />
        <KeyValueList rows={v.vitalRows} className="mt-1" />
      </Panel>

      <Panel className="px-4 pb-4 pt-1">
        <TabBar tabs={consultationTabs} value={v.tab} onChange={v.onTab} label="Consultation record" idPrefix={`${TAB_ID}-c`} className="no-scrollbar" />
        <div role="tabpanel" aria-labelledby={`${TAB_ID}-c-tab-${consultationTabs.indexOf(v.tab)}`} className="pt-4">
          <TabContent tab={v.tab} released={v.released} compact />
        </div>
      </Panel>

      <Panel className="p-4">
        <PanelHeader title="Lab results" aside={v.released ? "Released" : "Live"} />
        <div className="mt-3">
          <LabResults labs={v.labs} />
        </div>
      </Panel>

      <div className="flex flex-col-reverse gap-2 [&>button]:h-11 [&>button]:w-full">{v.actions}</div>
    </>
  );
}
