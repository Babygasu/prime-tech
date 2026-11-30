"use client";

/**
 * Stage A preview: the Applify shell and shared building blocks, rendered
 * with the shared dataset. This is a component kit, not a product module;
 * the Triage module itself is built in Stage B.
 */

import { Container } from "@/components/ui/primitives";
import { ScaledCanvas } from "@/components/visuals/Frame";
import { APP_HEIGHT, APP_WIDTH, AppShell } from "@/components/applify/shell";
import {
  ActionBar,
  ActionButton,
  BillingSummary,
  DataTable,
  Field,
  KeyValueList,
  Panel,
  PanelHeader,
  PatientBanner,
  ProgressList,
  QueueItem,
  Segmented,
  StatCard,
  StatusPill,
  TabBar,
  TriagePill,
  TriageScale,
  VitalsGrid,
  Worklist,
  NhisBadge,
} from "@/components/applify/ui";
import {
  DEMO_NOTICE,
  batchProgress,
  bill,
  cedi,
  claimsStats,
  consultationTabs,
  featured,
  moduleById,
  paymentMethods,
  patients,
  triageQueue,
  triageScale,
  vitals,
} from "@/components/applify/data";
import { useApplifyDemo } from "@/components/applify/useApplifyDemo";

export function Kit() {
  const demo = useApplifyDemo();
  const { state, dispatch } = demo;
  const module = moduleById[state.module];

  const workspace = (
    <div className="grid h-full grid-cols-[300px_1fr] gap-5">
      <Worklist title="Waiting queue" count={`${triageQueue.length} patients`}>
        {triageQueue.map((q, i) => {
          const p = patients[q.patient];
          return (
            <QueueItem
              key={q.ticket}
              ticket={q.ticket}
              name={p.name}
              meta={`${p.sex} · ${p.age} · ${p.cover}`}
              status={<StatusPill tone={q.status.tone}>{q.status.label}</StatusPill>}
              time={q.waiting}
              selected={state.selected.triage === i}
              onSelect={() => dispatch({ type: "select", module: "triage", index: i })}
            />
          );
        })}
      </Worklist>
      <div className="flex min-w-0 flex-col gap-5">
        <PatientBanner
          patient={featured}
          details={[`Folder ${featured.folderNo}`, `NHIS ${featured.nhisNo}`]}
          badges={
            <>
              <TriagePill category={state.triageCategory}>Triage: {state.triageCategory[0].toUpperCase() + state.triageCategory.slice(1)}</TriagePill>
              <NhisBadge expiry={featured.nhisExpiry} />
            </>
          }
        />
        <div className="grid grid-cols-4 gap-4">
          {claimsStats.map((s, i) => (
            <StatCard key={s.label} label={s.label} value={s.value} note={s.note} accent={(["accent", "accent", "success", "danger"] as const)[i]} />
          ))}
        </div>
        <Panel className="p-5">
          <PanelHeader title="Triage category (Ghana Triage Scale)" />
          <div className="mt-3.5">
            <TriageScale options={triageScale} value={state.triageCategory} onChange={(v) => dispatch({ type: "triageCategory", value: v })} />
          </div>
        </Panel>
        <ActionBar note="Building-block preview · Stage A">
          <ActionButton variant="secondary">Save draft</ActionButton>
          <ActionButton arrow done={state.done.kit} onClick={() => dispatch({ type: "complete", action: "kit" })}>
            {state.done.kit ? "Completed (demo)" : "Complete & send"}
          </ActionButton>
        </ActionBar>
      </div>
    </div>
  );

  return (
    <div className="bg-mist pb-24 pt-28">
      <Container>
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted">Development preview · not published</p>
        <h1 className="mt-2 text-[32px] font-bold tracking-[-0.03em] text-ink">Applify EMR kit: shell and building blocks</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-body">
          Stage A foundation rendered with the shared synthetic dataset. {DEMO_NOTICE}. Use the sidebar to check navigation states.
        </p>

        <h2 className="mt-10 text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">Desktop shell ({APP_WIDTH}×{APP_HEIGHT}, scaled to fit)</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white shadow-frame">
          <ScaledCanvas width={APP_WIDTH} height={APP_HEIGHT} label="Applify EMR shell preview with fictional data.">
            <AppShell module={module} onNavigate={demo.goTo}>
              {workspace}
            </AppShell>
          </ScaledCanvas>
        </div>

        <h2 className="mt-14 text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">Same blocks at phone width (360 px)</h2>
        <div className="mt-4 flex flex-wrap gap-6">
          <div className="w-[360px] max-w-full space-y-4 rounded-[28px] border border-line bg-paper p-4">
            <PatientBanner patient={featured} size="md" details={[`NHIS ${featured.nhisNo}`]} badges={<NhisBadge />} />
            <Panel className="p-4">
              <PanelHeader title="Vital signs" aside="08:12" />
              <VitalsGrid vitals={vitals.slice(0, 4)} columns={2} className="mt-3" />
            </Panel>
            <TriageScale options={triageScale} value={state.triageCategory} onChange={(v) => dispatch({ type: "triageCategory", value: v })} columns={2} />
            <TabBar
              tabs={consultationTabs}
              value={state.consultTab}
              onChange={(t) => dispatch({ type: "consultTab", value: t })}
              label="Consultation sections"
              idPrefix="kit-consult"
            />
            <Field label="Chief complaint" value="Fever and headache for 3 days…" multiline />
          </div>

          <div className="w-[360px] max-w-full space-y-4 rounded-[28px] border border-line bg-paper p-4">
            <Segmented
              label="Payment method"
              options={paymentMethods}
              value={state.paymentMethod}
              onChange={(v) => dispatch({ type: "paymentMethod", value: v })}
            />
            <BillingSummary
              rows={[
                { label: "NHIS covered", value: cedi(27.6) },
                { label: "Patient co-pay", value: cedi(0) },
              ]}
              total={{ label: "Total", value: cedi(27.6) }}
            />
            <Panel className="p-4">
              <PanelHeader title="Batch progress" />
              <div className="mt-3">
                <ProgressList rows={batchProgress} />
              </div>
            </Panel>
            <Panel className="p-4">
              <KeyValueList
                rows={[
                  { label: "BP", value: "148/96 mmHg", tone: "danger" },
                  { label: "Pulse", value: "104 bpm" },
                ]}
              />
            </Panel>
          </div>

          <div className="w-full max-w-[560px] overflow-x-auto rounded-[28px] border border-line bg-white p-4">
            <DataTable
              caption="Patient bill (fictional)"
              columns={[
                { key: "s", header: "Service", cell: (r) => r.service },
                { key: "d", header: "Dept.", cell: (r) => r.dept },
                { key: "n", header: "NHIS", align: "right", cell: (r) => (r.nhis ? cedi(r.nhis) : "—") },
                { key: "p", header: "Patient", align: "right", cell: (r) => (r.patient ? <span className="font-semibold text-signal-600">{cedi(r.patient)}</span> : "—") },
              ]}
              rows={bill.lines}
              rowKey={(r) => r.service}
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
