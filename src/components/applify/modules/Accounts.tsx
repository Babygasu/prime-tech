/**
 * Applify EMR demonstration: Accounts module.
 * Recreated from mockup 05 (revenue summary → itemised patient bill split
 * between NHIS and patient → receive payment; recent transactions).
 *
 * AccountsFull    fixed desktop workspace inside AppShell
 * AccountsCompact single-column layout for phones and narrow cards
 *
 * Payment controls are simulated: no prompt is sent and nothing is charged.
 */

import { cn } from "@/lib/cn";
import {
  accountsStats,
  bill,
  cedi,
  patients,
  payment,
  paymentMethods,
  recentTransactions,
  type BillLine,
  type PatientKey,
  type PaymentMethod,
} from "../data";
import { initialDemoState, type DemoControls, type DemoState } from "../useApplifyDemo";
import { ActionButton, DataTable, FieldBox, FieldLabel, Panel, PanelHeader, Segmented, StatCard, StatusPill } from "../ui";
import type { Tone } from "../data";

type Method = "Mobile money" | "Cash" | "Card" | "NHIS";
type Transaction = { key: string; patient: PatientKey; ref: string; time: string; amount: number; method: Method; isNew?: boolean };

const methodTone: Record<Method, Tone> = { "Mobile money": "success", Cash: "accent", Card: "accent", NHIS: "neutral" };
const dash = <span className="text-subtle">—</span>;

const baseTransactions: Transaction[] = recentTransactions.map((t) => ({
  key: `${t.patient}-${t.time}`,
  patient: t.patient,
  ref: t.ref,
  time: t.time,
  amount: t.amount,
  method: t.method === "MoMo" ? "Mobile money" : t.method,
}));

function accountsView(demo?: DemoControls) {
  const state: DemoState = demo?.state ?? initialDemoState;
  const patient = patients.esi;
  const paid = Boolean(state.done["accounts:pay"]);
  const method: PaymentMethod = state.paymentMethod;

  const transactions: Transaction[] = paid
    ? [{ key: "esi-new", patient: "esi", ref: "Receipt RCT-5522", time: "09:12", amount: payment.amountDue, method, isNew: true }, ...baseTransactions]
    : baseTransactions;

  return {
    patient,
    paid,
    method,
    transactions,
    onMethod: demo && !paid ? (m: PaymentMethod) => demo.dispatch({ type: "paymentMethod", value: m }) : undefined,
    pay: (
      <ActionButton arrow done={paid} disabled={!demo || paid} onClick={() => demo?.dispatch({ type: "complete", action: "accounts:pay" })} className="w-full">
        {paid ? `Payment recorded · ${method.toLowerCase()}` : method === "Mobile money" ? "Send payment prompt" : "Record payment"}
      </ActionButton>
    ),
  };
}

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function BillTable() {
  return (
    <DataTable<BillLine>
      caption={`Patient bill ${bill.invoiceNo} (fictional)`}
      rowKey={(l) => l.service}
      rows={bill.lines}
      className="[&_td]:px-2 [&_td]:text-[12.5px] [&_th]:px-2"
      columns={[
        { key: "s", header: "Service", cell: (l) => l.service },
        { key: "d", header: "Dept.", cell: (l) => l.dept, className: "w-[80px]" },
        { key: "q", header: "Qty", cell: (l) => l.qty, className: "w-[36px]" },
        { key: "t", header: "Tariff", cell: (l) => cedi(l.tariff), className: "w-[82px] whitespace-nowrap" },
        { key: "n", header: "NHIS", cell: (l) => (l.nhis === null ? dash : cedi(l.nhis)), className: "w-[82px] whitespace-nowrap" },
        {
          key: "p",
          header: "Patient",
          cell: (l) => (l.patient === null ? dash : <span className="font-semibold">{cedi(l.patient)}</span>),
          className: "w-[82px] whitespace-nowrap",
        },
      ]}
      footer={
        <tr className="border-b border-line text-[13px]">
          <td colSpan={4} className="px-2 py-2.5 text-right font-semibold text-ink">
            Totals
          </td>
          <td className="whitespace-nowrap px-2 py-2.5 font-semibold tabular-nums text-ink">{cedi(bill.totals.nhis)}</td>
          <td className="whitespace-nowrap px-2 py-2.5 font-semibold tabular-nums text-signal-600">{cedi(bill.totals.patient)}</td>
        </tr>
      }
    />
  );
}

function BillList() {
  return (
    <>
      <ul className="divide-y divide-line">
        {bill.lines.map((l) => (
          <li key={l.service} className="flex items-start justify-between gap-3 py-2.5">
            <span className="min-w-0">
              <span className="block text-[13px] text-ink">{l.service}</span>
              <span className="block text-[11.5px] text-muted">
                {l.dept} · Qty {l.qty} · Tariff {cedi(l.tariff)}
              </span>
            </span>
            <span className="shrink-0 text-right text-[12.5px] tabular-nums">
              {l.nhis !== null ? <span className="block text-ink">NHIS {cedi(l.nhis)}</span> : null}
              {l.patient !== null ? <span className="block font-semibold text-ink">Patient {cedi(l.patient)}</span> : null}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-1 flex justify-between border-t border-line pt-3 text-[13px] font-semibold">
        <span className="text-ink">NHIS {cedi(bill.totals.nhis)}</span>
        <span className="text-signal-600">Patient {cedi(bill.totals.patient)}</span>
      </div>
    </>
  );
}

function ReceivePayment({ v }: { v: ReturnType<typeof accountsView> }) {
  return (
    <div className="space-y-3.5">
      <div>
        <FieldLabel>Amount due</FieldLabel>
        <FieldBox
          className="mt-1.5 h-12"
          valueClassName="text-[20px] font-bold tracking-[-0.02em] tabular-nums"
          value={v.paid ? cedi(0) : cedi(payment.amountDue)}
        />
      </div>
      <div>
        <FieldLabel className="mb-1.5">Payment method</FieldLabel>
        <Segmented options={paymentMethods} value={v.method} onChange={v.onMethod} label="Payment method" />
      </div>
      {v.method === "Mobile money" ? (
        <div>
          <FieldLabel>Mobile number</FieldLabel>
          <FieldBox className="mt-1.5" value={payment.mobileNumber} />
        </div>
      ) : null}
      <div>
        <FieldLabel>Reference</FieldLabel>
        <FieldBox className="mt-1.5" value={v.paid ? "RCT-5522" : undefined} placeholder="Auto-generated" />
      </div>
    </div>
  );
}

function Transactions({ items }: { items: Transaction[] }) {
  return (
    <ul className="space-y-2">
      {items.map((t) => (
        <li
          key={t.key}
          className={cn("flex items-start justify-between gap-2 rounded-xl border px-3 py-2", t.isNew ? "border-accent-300 bg-accent-50/70" : "border-line")}
        >
          <span className="min-w-0">
            <span className="block text-[12.5px] font-semibold leading-snug text-ink">{patients[t.patient].name}</span>
            <span className="block text-[11px] text-muted">
              {t.ref} · {t.time}
            </span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-[12.5px] font-semibold tabular-nums text-ink">{cedi(t.amount)}</span>
            <StatusPill tone={methodTone[t.method]}>{t.method}</StatusPill>
          </span>
        </li>
      ))}
    </ul>
  );
}

const stats = accountsStats.map((s, i) => (
  <StatCard key={s.label} label={s.label} value={s.value} note={s.note} accent={(["accent", "success", "accent", "danger"] as const)[i]} />
));

/* ------------------------------------------------------------------ */
/* Layouts                                                             */
/* ------------------------------------------------------------------ */

export function AccountsFull({ demo }: { demo?: DemoControls }) {
  const v = accountsView(demo);
  return (
    <div className="grid h-full grid-cols-[1fr_250px] grid-rows-1 gap-5">
      <div className="flex min-h-0 min-w-0 flex-col gap-4">
        <div className="grid grid-cols-4 gap-3.5">{stats}</div>
        <div className="grid min-h-0 flex-1 grid-cols-[1fr_296px] grid-rows-1 gap-4">
          <Panel className="min-h-0 overflow-hidden px-4 pb-4 pt-3.5">
            <PanelHeader title={`Patient bill — ${v.patient.name}`} aside={`Invoice ${bill.invoiceNo}`} className="px-1" />
            <div className="mt-2.5">
              <BillTable />
            </div>
          </Panel>
          <Panel className="flex min-h-0 flex-col px-5 pb-5 pt-3.5">
            <PanelHeader title="Receive payment" />
            <div className="mt-3">
              <ReceivePayment v={v} />
            </div>
            <div className="mt-auto pt-4">{v.pay}</div>
          </Panel>
        </div>
      </div>

      <Panel className="min-h-0 overflow-hidden px-3.5 pb-3.5 pt-3.5">
        <PanelHeader title="Recent transactions" className="px-0.5" />
        <div className="mt-2.5">
          <Transactions items={v.transactions} />
        </div>
      </Panel>
    </div>
  );
}

export function AccountsCompact({ demo }: { demo?: DemoControls }) {
  const v = accountsView(demo);
  return (
    <>
      <div className="grid grid-cols-2 gap-3 [&_p:nth-child(3)]:text-[20px]">{stats}</div>

      <Panel className="p-4">
        <PanelHeader title="Patient bill" aside={bill.invoiceNo} />
        <p className="mt-1 text-[12.5px] font-semibold text-ink">{v.patient.name}</p>
        <div className="mt-1">
          <BillList />
        </div>
      </Panel>

      <Panel className="space-y-4 p-4">
        <PanelHeader title="Receive payment" />
        <ReceivePayment v={v} />
        <div className="[&>button]:h-11">{v.pay}</div>
      </Panel>

      <Panel className="p-4">
        <PanelHeader title="Recent transactions" />
        <div className="mt-3">
          <Transactions items={v.transactions.slice(0, 4)} />
        </div>
      </Panel>
    </>
  );
}
