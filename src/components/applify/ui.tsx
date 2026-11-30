/**
 * Applify EMR demonstration: shared interface building blocks.
 *
 * Presentation follows the live Prime-Techmate site (Inter, navy accent,
 * warm neutrals, soft shadows, rounded corners). Structure, labels and the
 * clinical/semantic status colours follow the client's Applify mockups.
 *
 * Every block is fluid: the full desktop module views place them on a fixed
 * grid, the compact (mobile) views stack the same blocks in one column.
 * Fields are display-only: the demonstration never collects input.
 */

import type { ComponentProps, ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Patient, Tone, TriageCategory } from "./data";
import { patientLine } from "./data";

/* ------------------------------------------------------------------ */
/* Colour maps                                                         */
/* ------------------------------------------------------------------ */

/** Status pill tones. Orange and danger keep the mockups' clinical meaning. */
export const toneClasses: Record<Tone, string> = {
  neutral: "bg-cloud text-charcoal-600",
  accent: "bg-accent-50 text-accent-600 ring-1 ring-inset ring-accent-100",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  orange: "bg-[#fdeee2] text-[#b4521a]",
  danger: "bg-signal-50 text-signal-600",
};

export const toneText: Record<Tone, string> = {
  neutral: "text-muted",
  accent: "text-accent-600",
  success: "text-success",
  warning: "text-warning",
  orange: "text-[#b4521a]",
  danger: "text-signal-600",
};

export const toneBar: Record<Tone, string> = {
  neutral: "bg-charcoal-300",
  accent: "bg-accent-600",
  success: "bg-success",
  warning: "bg-warning",
  orange: "bg-[#e0752f]",
  danger: "bg-signal-500",
};

/** Ghana Triage Scale colours: clinical, so kept as in the mockup. */
export const triageColours: Record<TriageCategory, { pill: string; selected: string; ring: string }> = {
  red: { pill: "bg-[#fde7e7] text-[#b42318]", selected: "bg-[#fdf0f0]", ring: "ring-[#d92d20]" },
  orange: { pill: "bg-[#fdeee2] text-[#b4521a]", selected: "bg-[#fdf1e7]", ring: "ring-[#e0752f]" },
  yellow: { pill: "bg-[#fdf6d3] text-[#8a6a00]", selected: "bg-[#fefae6]", ring: "ring-[#d4a90f]" },
  green: { pill: "bg-[#e3f4e9] text-[#1e7a46]", selected: "bg-[#eef8f2]", ring: "ring-[#2f9e5e]" },
};

/* ------------------------------------------------------------------ */
/* Basic surfaces and text                                             */
/* ------------------------------------------------------------------ */

export function Panel({ className, children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={cn("rounded-2xl border border-line bg-white", className)} {...rest}>
      {children}
    </div>
  );
}

/** Small uppercase section label used throughout the mockups ("VITAL SIGNS"). */
export function SectionLabel({ children, className, as: As = "p" }: { children: ReactNode; className?: string; as?: "p" | "h3" | "h4" | "span" }) {
  return <As className={cn("text-[11px] font-semibold uppercase tracking-[0.1em] text-charcoal-700", className)}>{children}</As>;
}

export function PanelHeader({ title, aside, className }: { title: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      {/* Not a heading element, so the demo never disturbs the website's heading outline. */}
      <SectionLabel>{title}</SectionLabel>
      {aside ? <span className="text-[12px] font-medium text-accent-600">{aside}</span> : null}
    </div>
  );
}

/** Small label above a field ("BLOOD PRESSURE"). */
export function FieldLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[10.5px] font-semibold uppercase tracking-[0.08em] text-charcoal-600", className)}>{children}</p>;
}

/* ------------------------------------------------------------------ */
/* Status and identity                                                 */
/* ------------------------------------------------------------------ */

export function StatusPill({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold", toneClasses[tone], className)}>
      {children}
    </span>
  );
}

export function TriagePill({ category, children, className }: { category: TriageCategory; children?: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold", triageColours[category].pill, className)}>
      {children ?? category[0].toUpperCase() + category.slice(1)}
    </span>
  );
}

export function NhisBadge({ expiry }: { expiry?: string }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
      <Check aria-hidden className="size-3" strokeWidth={3} />
      NHIS Active{expiry ? ` · exp. ${expiry}` : ""}
    </span>
  );
}

export function Avatar({ initials, size = "md", className }: { initials: string; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-accent-600 font-semibold tracking-tight text-white",
        size === "sm" && "size-8 text-[12px]",
        size === "md" && "size-10 text-[13px]",
        size === "lg" && "size-12 text-[16px]",
        className,
      )}
    >
      {initials}
    </span>
  );
}

/**
 * Patient information panel: avatar, name, demographics and identifiers,
 * with status badges on the right (NHIS, triage category).
 */
export function PatientBanner({
  patient,
  details,
  badges,
  size = "lg",
  className,
}: {
  patient: Patient;
  /** Extra identifiers after sex and age (folder, lab or Rx number…). */
  details?: string[];
  badges?: ReactNode;
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-accent-100 bg-accent-50/70",
        size === "lg" ? "px-5 py-3.5" : "px-4 py-3",
        className,
      )}
    >
      <Avatar initials={patient.initials} size={size === "lg" ? "lg" : "md"} />
      <div className="min-w-0 flex-1">
        <p className={cn("font-semibold tracking-[-0.01em] text-ink", size === "lg" ? "text-[18px]" : "text-[15px]")}>{patient.name}</p>
        <p className="mt-0.5 text-[12.5px] text-muted">{patientLine(patient, details)}</p>
      </div>
      {badges ? <div className="flex flex-wrap items-center gap-1.5">{badges}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Worklists and queues                                                */
/* ------------------------------------------------------------------ */

export function Worklist({
  title,
  count,
  children,
  className,
  label,
}: {
  title: string;
  count: string;
  children: ReactNode;
  className?: string;
  /** Accessible name for the list of patients. */
  label?: string;
}) {
  return (
    <Panel className={cn("flex flex-col p-4", className)}>
      <PanelHeader title={title} aside={count} />
      <ul aria-label={label ?? title} className="mt-3 space-y-2">
        {children}
      </ul>
    </Panel>
  );
}

/**
 * One row in a queue or worklist. Rendered as a button when `onSelect` is
 * given so visitors can switch between sample patients.
 */
export function QueueItem({
  ticket,
  name,
  meta,
  status,
  time,
  selected,
  onSelect,
}: {
  ticket: string;
  name: string;
  meta: string;
  status: ReactNode;
  time: string;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const body = (
    <>
      <span
        aria-hidden
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full text-[11px] font-semibold",
          selected ? "bg-white text-accent-600 ring-1 ring-accent-200" : "bg-accent-50 text-accent-600",
        )}
      >
        {ticket}
      </span>
      <span className="min-w-0 flex-1">
        {/* Names wrap rather than truncate, as in the mockups' queues. */}
        <span className="block text-[13.5px] font-semibold leading-snug text-ink">{name}</span>
        <span className="block text-[11.5px] leading-snug text-muted">{meta}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        {status}
        <span className="text-[11px] tabular-nums text-subtle">{time}</span>
      </span>
    </>
  );
  const classes = cn(
    "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors duration-200",
    selected ? "border-accent-300 bg-accent-50/80 shadow-[0_0_0_1px_var(--color-accent-200)]" : "border-line bg-white",
    onSelect && !selected && "hover:border-charcoal-900/15 hover:bg-mist",
  );
  return (
    <li>
      {onSelect ? (
        <button type="button" aria-pressed={selected} onClick={onSelect} className={classes}>
          {body}
        </button>
      ) : (
        <div className={classes} aria-current={selected || undefined}>
          {body}
        </div>
      )}
    </li>
  );
}

/**
 * Compact (phone) version of a queue: sideways-scrolling cards inside a
 * panel. Scrolls within the panel, never the page.
 */
export function QueueChips({
  title,
  count,
  label,
  items,
}: {
  title: string;
  count: string;
  label: string;
  items: { key: string; ticket?: string; name: string; status: ReactNode; selected?: boolean; onSelect?: () => void }[];
}) {
  return (
    <Panel className="py-3">
      <PanelHeader title={title} aside={count} className="px-4" />
      <ul aria-label={label} className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto px-4 pb-0.5">
        {items.map((q) => {
          const content = (
            <>
              {q.ticket ? <span className="text-[11px] font-semibold text-accent-600">{q.ticket}</span> : null}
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
  );
}

/** Shown when a sample row is selected whose details are not part of the demo. */
export function NotInDemo({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid place-items-center rounded-xl border border-dashed border-line bg-mist/50 px-6 py-8 text-center text-[13px] text-muted", className)}>
      <p className="max-w-sm">{children}</p>
    </div>
  );
}

/** Checkbox for table rows (demonstration selection only). */
export function RowCheckbox({ checked, onChange, label }: { checked: boolean; onChange?: () => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={!onChange}
      onClick={onChange}
      className={cn(
        "relative grid size-[18px] place-items-center rounded-[5px] border transition-colors duration-150 before:absolute before:-inset-[13px] before:content-[''] disabled:cursor-default",
        checked ? "border-accent-600 bg-accent-600 text-white" : "border-charcoal-300 bg-white",
      )}
    >
      {checked ? <Check aria-hidden className="size-3" strokeWidth={3.5} /> : null}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Statistics                                                          */
/* ------------------------------------------------------------------ */

/** KPI card with the soft corner disc seen in the mockups. */
export function StatCard({
  label,
  value,
  note,
  accent = "accent",
  className,
}: {
  label: string;
  value: string;
  note?: { text: string; tone: Tone };
  /** Colour of the decorative corner disc. */
  accent?: Tone;
  className?: string;
}) {
  const disc: Record<Tone, string> = {
    neutral: "bg-cloud",
    accent: "bg-accent-50",
    success: "bg-success-soft",
    warning: "bg-warning-soft",
    orange: "bg-[#fdeee2]",
    danger: "bg-signal-50",
  };
  return (
    <Panel className={cn("relative overflow-hidden px-4 py-3.5", className)}>
      <span aria-hidden className={cn("absolute -right-6 -top-8 size-20 rounded-full", disc[accent])} />
      <p className="relative text-[10.5px] font-semibold uppercase tracking-[0.1em] text-charcoal-600">{label}</p>
      <p className="relative mt-1.5 text-[26px] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums">{value}</p>
      {note ? <p className={cn("relative mt-2 text-[12px] font-medium", toneText[note.tone])}>{note.text}</p> : null}
    </Panel>
  );
}

/** Simple label / value rows ("Today's vitals", "Today" totals). */
export function KeyValueList({
  rows,
  className,
}: {
  rows: { label: ReactNode; value: ReactNode; emphasis?: boolean; tone?: Tone }[];
  className?: string;
}) {
  return (
    <dl className={cn("divide-y divide-line", className)}>
      {rows.map((r, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-2.5">
          <dt className="text-[12.5px] text-muted">{r.label}</dt>
          <dd className={cn("text-[13.5px] tabular-nums", r.emphasis ? "font-bold" : "font-semibold", r.tone ? toneText[r.tone] : "text-ink")}>
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Horizontal progress rows (claims batch progress). */
export function ProgressList({ rows }: { rows: { label: string; value: number; of: number; tone: Tone }[] }) {
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="text-body">{r.label}</span>
            <span className="font-semibold tabular-nums text-ink">{r.value.toLocaleString("en-US")}</span>
          </div>
          <div
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cloud"
            role="progressbar"
            aria-label={r.label}
            aria-valuemin={0}
            aria-valuemax={r.of}
            aria-valuenow={r.value}
          >
            <div className={cn("h-full rounded-full", toneBar[r.tone])} style={{ width: `${(r.value / r.of) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Tables                                                              */
/* ------------------------------------------------------------------ */

export type Column<Row> = {
  key: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  className?: string;
  /** Right-align numeric columns. */
  align?: "left" | "right";
};

export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  caption,
  rowClassName,
  footer,
  className,
}: {
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  caption: string;
  rowClassName?: (row: Row) => string | undefined;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <table className={cn("w-full border-collapse text-left", className)}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="bg-mist">
          {columns.map((c) => (
            <th
              key={c.key}
              scope="col"
              className={cn(
                "px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-charcoal-600 first:rounded-l-lg last:rounded-r-lg",
                c.align === "right" && "text-right",
                c.className,
              )}
            >
              {c.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={rowKey(row)} className={cn("border-b border-line", rowClassName?.(row))}>
            {columns.map((c) => (
              <td key={c.key} className={cn("px-3 py-2.5 text-[13px] text-ink", c.align === "right" && "text-right tabular-nums", c.className)}>
                {c.cell(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      {footer ? <tfoot>{footer}</tfoot> : null}
    </table>
  );
}

/* ------------------------------------------------------------------ */
/* Forms (display-only)                                                */
/* ------------------------------------------------------------------ */

/**
 * Looks like a form input, but is display-only text: the demonstration
 * never accepts or stores input.
 */
export function FieldBox({
  value,
  unit,
  high,
  placeholder,
  multiline,
  className,
  valueClassName,
}: {
  value?: ReactNode;
  unit?: string;
  /** Above normal range: red value arrow, as in the triage mockup. */
  high?: boolean;
  placeholder?: string;
  multiline?: boolean;
  className?: string;
  valueClassName?: string;
}) {
  return (
    <div
      className={cn(
        "flex rounded-lg border border-line bg-white px-3 text-[13.5px] text-ink",
        multiline ? "min-h-[76px] items-start py-2.5 leading-relaxed" : "h-10 items-center",
        className,
      )}
    >
      <span className={cn("min-w-0 flex-1", !value && "text-subtle", valueClassName)}>{value || placeholder}</span>
      {unit ? (
        <span className="ml-2 flex shrink-0 items-center gap-1 text-[11.5px] text-subtle">
          {unit}
          {high ? (
            <span className="font-semibold text-signal-600" aria-label="above normal range">
              ↑
            </span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}

export function Field({ label, className, ...box }: { label: string; className?: string } & ComponentProps<typeof FieldBox>) {
  return (
    <div className={className}>
      <FieldLabel>{label}</FieldLabel>
      <FieldBox className="mt-1.5" {...box} />
    </div>
  );
}

/** Vital signs grid (4 columns on desktop, 2 in compact views). */
export function VitalsGrid({
  vitals,
  columns = 4,
  className,
}: {
  vitals: { key: string; label: string; value: string; unit: string; high?: boolean }[];
  columns?: 2 | 4;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-x-4 gap-y-3.5", columns === 4 ? "grid-cols-4" : "grid-cols-2", className)}>
      {vitals.map((v) => (
        <Field key={v.key} label={v.label} value={v.value} placeholder="—" unit={v.unit} high={v.high} />
      ))}
    </div>
  );
}

/**
 * Ghana Triage Scale selector. Interactive as a radio group when
 * `onChange` is provided (demonstration only).
 */
export function TriageScale({
  options,
  value,
  onChange,
  columns = 4,
}: {
  options: { id: TriageCategory; label: string; target: string }[];
  /** null = not yet triaged (no category selected). */
  value: TriageCategory | null;
  onChange?: (id: TriageCategory) => void;
  columns?: 2 | 4;
}) {
  return (
    <div role="radiogroup" aria-label="Triage category" className={cn("grid gap-3", columns === 4 ? "grid-cols-4" : "grid-cols-2")}>
      {options.map((o, idx) => {
        const selected = o.id === value;
        const colours = triageColours[o.id];
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={!onChange}
            tabIndex={onChange ? (selected || (value === null && idx === 0) ? 0 : -1) : undefined}
            onClick={() => onChange?.(o.id)}
            onKeyDown={(e) => {
              if (!onChange) return;
              const i = Math.max(0, options.findIndex((x) => x.id === value));
              const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = options[(i + step + options.length) % options.length];
              onChange(next.id);
              (e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[options.indexOf(next)])?.focus();
            }}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-center transition-colors duration-200 disabled:cursor-default",
              selected ? cn("border-transparent ring-2", colours.ring, colours.selected) : "border-line bg-white",
              onChange && !selected && "hover:bg-mist",
            )}
          >
            <span className={cn("rounded-full px-2.5 py-0.5 text-[12px] font-semibold", colours.pill)}>{o.label}</span>
            <span className="text-[11.5px] text-muted">{o.target}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Segmented choice (payment method). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange?: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-2" style={{ gridTemplateColumns: `1.45fr repeat(${options.length - 1}, 1fr)` }}>
      {options.map((o, i) => {
        const selected = o === value;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={!onChange}
            tabIndex={onChange ? (selected ? 0 : -1) : undefined}
            onClick={() => onChange?.(o)}
            onKeyDown={(e) => {
              if (!onChange) return;
              const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (i + step + options.length) % options.length;
              onChange(options[next]);
              (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
            }}
            className={cn(
              "h-10 whitespace-nowrap rounded-lg border px-1 text-[13px] transition-colors duration-200 disabled:cursor-default",
              selected ? "border-accent-500 bg-accent-50 font-semibold text-accent-600 ring-1 ring-accent-500" : "border-line bg-white text-ink",
              onChange && !selected && "hover:bg-mist",
            )}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */

/**
 * Underlined tab bar as in the Consultation and Laboratory mockups.
 * Keyboard: arrow keys move between tabs.
 */
export function TabBar<T extends string>({
  tabs,
  value,
  onChange,
  label,
  idPrefix,
  className,
}: {
  tabs: readonly T[];
  value: T;
  onChange?: (t: T) => void;
  label: string;
  idPrefix: string;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={cn("flex gap-1 overflow-x-auto border-b border-line", className)}>
      {tabs.map((t, i) => {
        const selected = t === value;
        return (
          <button
            key={t}
            id={`${idPrefix}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={!onChange}
            onClick={() => onChange?.(t)}
            onKeyDown={(e) => {
              if (!onChange) return;
              const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (i + step + tabs.length) % tabs.length;
              onChange(tabs[next]);
              (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
            }}
            className={cn(
              "relative -mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2.5 text-[13.5px] transition-colors duration-200 disabled:cursor-default",
              selected ? "border-accent-600 font-semibold text-accent-600" : "border-transparent text-muted",
              onChange && !selected && "hover:text-ink",
            )}
          >
            {t}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

type ActionVariant = "primary" | "secondary" | "confirm";

/**
 * Demonstration action button. Clicking only changes local demo state
 * (e.g. a status pill); nothing is saved or sent anywhere.
 */
export function ActionButton({
  variant = "primary",
  arrow,
  done,
  children,
  className,
  ...rest
}: ComponentProps<"button"> & { variant?: ActionVariant; arrow?: boolean; done?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-[13.5px] font-semibold transition-colors duration-200 disabled:cursor-default",
        // cn() does not merge conflicting classes, so the done state replaces the variant styles outright.
        done
          ? "bg-success-soft text-success ring-1 ring-success/20"
          : cn(
              variant === "primary" && "bg-accent-600 text-white shadow-[0_1px_0_rgb(255_255_255/0.12)_inset] enabled:hover:bg-accent-700",
              // Green confirm is the mockup's dispensing action colour (semantic: completes a clinical step).
              variant === "confirm" && "bg-success text-white enabled:hover:bg-[#256548]",
              variant === "secondary" && "border border-accent-200 bg-white text-accent-600 enabled:hover:bg-accent-50",
            ),
        className,
      )}
      {...rest}
    >
      {done ? <Check aria-hidden className="size-4" strokeWidth={2.5} /> : null}
      {children}
      {arrow && !done ? <ArrowRight aria-hidden className="size-3.5" /> : null}
    </button>
  );
}

/** Bottom action row: optional note on the left, buttons on the right. */
export function ActionBar({ note, children, className }: { note?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center justify-end gap-3", className)}>
      {note ? <p className="mr-auto text-[12px] text-muted">{note}</p> : null}
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Finance                                                             */
/* ------------------------------------------------------------------ */

/** NHIS / patient split with a total (pharmacy and billing summaries). */
export function BillingSummary({
  rows,
  total,
  className,
}: {
  rows: { label: string; value: string; tone?: Tone }[];
  total: { label: string; value: string };
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-line bg-mist/60 px-4 py-2", className)}>
      <KeyValueList rows={rows} />
      <div className="flex items-center justify-between border-t border-line py-3">
        <span className="text-[13.5px] font-semibold text-ink">{total.label}</span>
        <span className="text-[20px] font-bold tracking-[-0.02em] text-ink tabular-nums">{total.value}</span>
      </div>
    </div>
  );
}
