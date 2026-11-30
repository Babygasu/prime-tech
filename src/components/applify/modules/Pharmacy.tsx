/**
 * Applify EMR demonstration: Pharmacy module.
 * Recreated from mockup 04 (prescription queue → dispensing with batch,
 * expiry, stock and NHIS cover → counselling and billing summary; stock
 * alerts and today's totals alongside).
 *
 * PharmacyFull    fixed desktop workspace inside AppShell
 * PharmacyCompact single-column layout for phones and narrow cards
 */

import { Check } from "lucide-react";
import { cedi, patients, pharmacyToday, prescription, prescriptionQueue, stockAlerts, type Patient } from "../data";
import { initialDemoState, type DemoControls, type DemoState } from "../useApplifyDemo";
import {
  ActionBar,
  ActionButton,
  BillingSummary,
  DataTable,
  FieldBox,
  FieldLabel,
  KeyValueList,
  NhisBadge,
  NotInDemo,
  Panel,
  PanelHeader,
  PatientBanner,
  QueueChips,
  QueueItem,
  StatusPill,
  Worklist,
} from "../ui";

type RxItem = (typeof prescription.items)[number];

const nhisTotal = prescription.items.reduce((sum, i) => sum + (i.cover === "NHIS" ? i.amount : 0), 0);
const coPay = prescription.items.reduce((sum, i) => sum + (i.cover === "NHIS" ? 0 : i.amount), 0);

function pharmacyView(demo?: DemoControls) {
  const state: DemoState = demo?.state ?? initialDemoState;
  const index = state.selected.pharmacy;
  const entry = prescriptionQueue[index] ?? prescriptionQueue[0];
  const patient: Patient = patients[entry.patient];
  /** Only the featured prescription is open for dispensing in this demonstration. */
  const featured = entry.patient === "esi";
  const dispensed = Boolean(state.done["pharmacy:dispense"]);
  const label = Boolean(state.done["pharmacy:label"]);

  const items = prescriptionQueue.map((q, i) => {
    const p = patients[q.patient];
    const status = q.patient === "esi" && dispensed ? { label: "Dispensed", tone: "success" as const } : q.status;
    return {
      key: q.patient,
      ticket: "Rx",
      name: p.name,
      meta: `${q.items} ${q.items === 1 ? "item" : "items"} · ${q.cover}`,
      status: <StatusPill tone={status.tone}>{status.label}</StatusPill>,
      time: q.time,
      selected: i === index,
      onSelect: demo ? () => demo.dispatch({ type: "select", module: "pharmacy", index: i }) : undefined,
    };
  });

  const banner = (compact?: boolean) => (
    <PatientBanner
      patient={patient}
      size={compact ? "md" : "lg"}
      details={featured ? (compact ? [`Rx ${prescription.rxNo}`] : [`Rx ${prescription.rxNo}`, `Dr. E. Ansong · ${prescription.prescribedAt}`]) : [entry.cover]}
      badges={patient.cover === "NHIS" ? <NhisBadge /> : <StatusPill tone="warning">Cash patient</StatusPill>}
    />
  );

  const notShown =
    entry.cover === "Cash" && entry.status.label === "Awaiting payment"
      ? "Cash prescription awaiting payment at Accounts. Dispensing opens once payment is recorded."
      : `${entry.status.label} prescription. Details for this sample patient are not part of the demonstration.`;

  const actions = featured ? (
    <>
      <ActionButton variant="secondary" done={label} disabled={!demo || label} onClick={() => demo?.dispatch({ type: "complete", action: "pharmacy:label" })}>
        {label ? "Label ready" : "Print label"}
      </ActionButton>
      <ActionButton variant="confirm" done={dispensed} disabled={!demo || dispensed} onClick={() => demo?.dispatch({ type: "complete", action: "pharmacy:dispense" })}>
        {dispensed ? null : <Check aria-hidden className="size-4" strokeWidth={2.5} />}
        {dispensed ? "Dispensed" : "Confirm & dispense"}
      </ActionButton>
    </>
  ) : null;

  return { featured, items, banner, actions, notShown };
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function InteractionNote() {
  return (
    <span className="inline-flex items-center gap-1">
      No drug interactions found <Check aria-hidden className="size-3.5" strokeWidth={2.5} />
    </span>
  );
}

function QtyBox({ qty }: { qty: number }) {
  return <span className="inline-flex h-[34px] w-14 items-center rounded-md border border-line bg-white px-2.5 tabular-nums">{qty}</span>;
}

function DispensingTable() {
  return (
    <DataTable<RxItem>
      caption="Medicines to dispense (fictional)"
      rowKey={(i) => i.medicine}
      rows={prescription.items}
      className="[&_td]:px-2 [&_td]:py-3 [&_th]:px-2"
      columns={[
        {
          key: "m",
          header: "Medicine",
          cell: (i) => (
            <>
              <span className="block font-semibold">{i.medicine}</span>
              <span className="block text-[11.5px] text-muted">
                {i.strength} {i.form}
              </span>
            </>
          ),
        },
        { key: "d", header: "Dosage", cell: (i) => <span className="text-[12.5px] leading-snug">{i.dosage}</span>, className: "w-[92px]" },
        { key: "q", header: "Qty", cell: (i) => <QtyBox qty={i.qty} />, className: "w-[70px]" },
        { key: "b", header: "Batch / expiry", cell: (i) => <span className="text-[12.5px]">{i.batch}</span>, className: "w-[118px]" },
        { key: "s", header: "Stock", cell: (i) => <StatusPill tone="success">{i.stock}</StatusPill>, className: "w-[64px]" },
        { key: "c", header: "Cover", cell: (i) => <StatusPill tone="success">{i.cover}</StatusPill>, className: "w-[64px]" },
        { key: "a", header: "Amount", cell: (i) => cedi(i.amount), align: "right", className: "w-[92px]" },
      ]}
    />
  );
}

function DispensingList() {
  return (
    <ul className="space-y-2">
      {prescription.items.map((i) => (
        <li key={i.medicine} className="rounded-xl border border-line p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold text-ink">{i.medicine}</p>
              <p className="text-[11.5px] text-muted">
                {i.strength} {i.form} · {i.dosage}
              </p>
            </div>
            <span className="shrink-0 text-[13px] font-semibold tabular-nums text-ink">{cedi(i.amount)}</span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-body">
            <span>
              Qty <span className="font-semibold text-ink">{i.qty}</span>
            </span>
            <span>Batch {i.batch}</span>
            <StatusPill tone="success">Stock {i.stock}</StatusPill>
            <StatusPill tone="success">{i.cover}</StatusPill>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Summary() {
  return (
    <BillingSummary
      rows={[
        { label: "NHIS covered", value: cedi(nhisTotal) },
        { label: "Patient co-pay", value: cedi(coPay) },
      ]}
      total={{ label: "Total", value: cedi(nhisTotal + coPay) }}
    />
  );
}

function Counselling() {
  return (
    <div>
      <FieldLabel>Counselling notes</FieldLabel>
      <FieldBox multiline value={prescription.counselling} className="mt-1.5 min-h-[100px]" />
    </div>
  );
}

function StockAlerts() {
  return (
    <ul className="space-y-2">
      {stockAlerts.map((s) => (
        <li key={s.item} className="flex items-start justify-between gap-2 rounded-xl border border-line px-3 py-2.5">
          <span className="min-w-0">
            <span className="block text-[12.5px] font-semibold leading-snug text-ink">{s.item}</span>
            <span className="mt-0.5 block text-[11px] text-muted">{s.detail}</span>
          </span>
          <StatusPill tone={s.status.tone}>{s.status.label}</StatusPill>
        </li>
      ))}
    </ul>
  );
}

const todayRows = pharmacyToday.map((t) => ({ label: t.label, value: t.value }));

/* ------------------------------------------------------------------ */
/* Layouts                                                             */
/* ------------------------------------------------------------------ */

export function PharmacyFull({ demo }: { demo?: DemoControls }) {
  const v = pharmacyView(demo);
  return (
    <div className="grid h-full grid-cols-[288px_1fr_222px] grid-rows-1 gap-5">
      <Worklist title="Prescription queue" count="11 patients" label="Prescription queue (sample patients)" className="min-h-0">
        {v.items.map((q) => (
          <QueueItem {...q} key={q.key} />
        ))}
      </Worklist>

      <div className="flex min-h-0 min-w-0 flex-col gap-3.5">
        {v.banner()}
        <Panel className="min-h-0 flex-1 overflow-hidden px-4 pb-4 pt-3.5">
          {v.featured ? (
            <>
              <PanelHeader title="Dispensing" aside={<InteractionNote />} className="px-1" />
              <div className="mt-2.5">
                <DispensingTable />
              </div>
              <div className="mt-4 grid grid-cols-[1fr_250px] items-start gap-4 px-1">
                <Counselling />
                <Summary />
              </div>
            </>
          ) : (
            <NotInDemo className="h-full">{v.notShown}</NotInDemo>
          )}
        </Panel>
        <ActionBar>{v.actions}</ActionBar>
      </div>

      <div className="flex min-h-0 flex-col gap-3.5">
        <Panel className="px-3.5 pb-3.5 pt-3.5">
          <PanelHeader title="Stock alerts" />
          <div className="mt-2.5">
            <StockAlerts />
          </div>
        </Panel>
        <Panel className="min-h-0 flex-1 px-4 pt-3.5">
          <PanelHeader title="Today" />
          <KeyValueList rows={todayRows} className="mt-1" />
        </Panel>
      </div>
    </div>
  );
}

export function PharmacyCompact({ demo }: { demo?: DemoControls }) {
  const v = pharmacyView(demo);
  return (
    <>
      <QueueChips title="Prescription queue" count="11 patients" label="Prescription queue (sample patients)" items={v.items} />

      {v.banner(true)}

      <Panel className="space-y-4 p-4">
        {v.featured ? (
          <>
            <div>
              <PanelHeader title="Dispensing" />
              <p className="mt-1 text-[11.5px] font-medium text-accent-600">
                <InteractionNote />
              </p>
            </div>
            <DispensingList />
            <Counselling />
            <Summary />
          </>
        ) : (
          <NotInDemo>{v.notShown}</NotInDemo>
        )}
      </Panel>

      {v.actions ? <div className="flex flex-col-reverse gap-2 [&>button]:h-11 [&>button]:w-full">{v.actions}</div> : null}

      <Panel className="p-4">
        <PanelHeader title="Stock alerts" />
        <div className="mt-3">
          <StockAlerts />
        </div>
      </Panel>

      <Panel className="px-4 pt-3.5">
        <PanelHeader title="Today" />
        <KeyValueList rows={todayRows} className="mt-1" />
      </Panel>
    </>
  );
}
