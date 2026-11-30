/**
 * How information moves between Applify EMR modules during an outpatient
 * visit. Branching, not a fixed pipeline: each visit uses only the modules
 * it needs. Examples come from the fictional demonstration data.
 */

import { ArrowDown, CornerDownLeft, ReceiptText, type LucideProps } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { moduleById, type ModuleId } from "./data";
import { moduleIcons } from "./shell";

function Node({
  module,
  icon,
  title,
  condition,
  children,
  muted,
}: {
  module?: ModuleId;
  icon?: ComponentType<LucideProps>;
  title?: string;
  condition?: string;
  children: ReactNode;
  muted?: boolean;
}) {
  const Icon = module ? moduleIcons[module] : icon!;
  return (
    <div className={cn("h-full rounded-2xl border p-4 sm:p-5", muted ? "border-dashed border-line bg-mist/60" : "border-line bg-white shadow-soft")}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className={cn("grid size-9 place-items-center rounded-xl", muted ? "bg-cloud text-charcoal-600" : "bg-accent-50 text-accent-600 ring-1 ring-accent-100")}>
          <Icon aria-hidden className="size-[18px]" />
        </span>
        <p className="text-[15px] font-bold tracking-[-0.01em] text-ink">{module ? moduleById[module].label : title}</p>
        {condition ? <span className="rounded-full bg-cloud px-2 py-0.5 text-[11px] font-semibold text-charcoal-600">{condition}</span> : null}
      </div>
      <div className="mt-2.5 text-[14px] leading-relaxed text-body">{children}</div>
    </div>
  );
}

function Down({ label }: { label?: string }) {
  return (
    <div aria-hidden className="flex items-center justify-center gap-2 py-3 text-[12px] font-medium text-muted">
      <ArrowDown className="size-4 text-accent-500" />
      {label}
    </div>
  );
}

export function InformationFlow() {
  return (
    <div>
      <ol className="mx-auto max-w-5xl" aria-label="How information moves between Applify EMR modules">
        <li>
          <div className="grid gap-3 md:grid-cols-2">
            <Node module="triage">
              Vital signs, the triage category and the chief complaint are recorded once and routed to a consulting room.
            </Node>
            <Node module="consultation">
              The doctor sees triage findings, writes notes, codes diagnoses and decides what the visit needs next.
            </Node>
          </div>
          <Down label="Depending on the visit" />
        </li>

        <li>
          <div className="grid gap-3 md:grid-cols-3">
            <Node module="laboratory" condition="When tests are requested">
              Requests appear on the lab worklist.{" "}
              <span className="inline-flex items-center gap-1 font-medium text-accent-600">
                <CornerDownLeft aria-hidden className="size-3.5" />
                Validated results return to the doctor.
              </span>
            </Node>
            <Node module="pharmacy" condition="When medicines are prescribed">
              The prescription is dispensed with batch, stock and NHIS cover details.
            </Node>
            <Node icon={moduleIcons.consultation} title="Neither needed" muted>
              Some visits end after consultation, with no tests and no medicines.
            </Node>
          </div>
          <Down />
        </li>

        <li>
          <Node module="accounts">
            Services from each department are billed together, split into the NHIS portion and anything the patient pays.
          </Node>
          <Down />
        </li>

        <li>
          <div className="grid gap-3 md:grid-cols-2">
            <Node module="claims" condition="NHIS-covered services">
              Covered encounters join the monthly claims batch, where they are pre-vetted before submission.
            </Node>
            <Node icon={ReceiptText} title="Payment receipt" condition="Cash or co-pay" muted>
              Amounts the patient pays are received in Accounts by mobile money, cash or card.
            </Node>
          </div>
        </li>
      </ol>
      <p className="mx-auto mt-8 max-w-2xl text-center text-[14px] leading-relaxed text-muted">
        Not every patient passes through every module. The product demonstration follows one sample visit, with fictional data.
      </p>
    </div>
  );
}
