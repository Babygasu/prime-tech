/**
 * Applify EMR demonstration: application shell (sidebar, header, status),
 * recreated from the client mockups and styled with the site's tokens.
 *
 * Desktop views render at a fixed APP_WIDTH × APP_HEIGHT and are scaled to
 * fit by the presentation wrapper. The wordmark is a temporary text mark
 * until the official Applify logo is supplied.
 */

import type { ComponentType, ReactNode } from "react";
import { Bell, FlaskConical, HeartPulse, LayoutDashboard, Pill, Plus, ReceiptText, Search, type LucideProps } from "lucide-react";
import { cn } from "@/lib/cn";
import { facility, modules, type ModuleId, type ModuleMeta, type NavGroup } from "./data";
import { Avatar } from "./ui";

export const APP_WIDTH = 1440;
/** 16:9, close to the mockups' wide desktop-client proportions. */
export const APP_HEIGHT = 810;

/** Cedi sign used as the Accounts icon, as in the mockup. */
function CediIcon({ className }: LucideProps) {
  return (
    <span aria-hidden className={cn("grid place-items-center text-[15px] font-semibold leading-none", className)}>
      ₵
    </span>
  );
}

export const moduleIcons: Record<ModuleId, ComponentType<LucideProps>> = {
  triage: HeartPulse,
  consultation: Plus,
  laboratory: FlaskConical,
  pharmacy: Pill,
  accounts: CediIcon,
  claims: ReceiptText,
};

/** Temporary text wordmark. Do not replace with an invented logo. */
export function Wordmark({ className, size = "md" }: { className?: string; size?: "sm" | "md" }) {
  return (
    <span className={cn("inline-flex items-baseline gap-1.5 font-bold tracking-[-0.03em] text-ink", className)}>
      <span className={size === "md" ? "text-[24px]" : "text-[17px]"}>Applify</span>
      <span className={cn("font-semibold tracking-[0.14em] text-accent-600", size === "md" ? "text-[11px]" : "text-[9.5px]")}>EMR</span>
    </span>
  );
}

const groups: NavGroup[] = ["Clinical", "Finance"];

export function Sidebar({
  active,
  onNavigate,
  className,
}: {
  active: ModuleId;
  /** When provided, module links become buttons that switch modules. */
  onNavigate?: (id: ModuleId) => void;
  className?: string;
}) {
  return (
    <nav aria-label="Applify EMR modules" className={cn("flex h-full w-[212px] shrink-0 flex-col border-r border-line bg-mist/70 px-4 pb-4 pt-6", className)}>
      <div className="border-b border-line px-2 pb-5">
        <Wordmark />
      </div>

      <ul className="mt-5 space-y-1">
        {/* Present in the product navigation but not part of this demonstration. */}
        <li>
          <span className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] text-subtle" title="Not included in this demonstration">
            <LayoutDashboard aria-hidden className="size-[17px]" />
            Dashboard
          </span>
        </li>
      </ul>

      {groups.map((g) => (
        <div key={g} className="mt-5">
          <p className="px-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-subtle">{g}</p>
          <ul className="mt-2 space-y-1">
            {modules
              .filter((m) => m.group === g)
              .map((m) => (
                <li key={m.id}>
                  <NavItem module={m} active={m.id === active} onNavigate={onNavigate} />
                </li>
              ))}
          </ul>
        </div>
      ))}

      <div className="mt-auto rounded-xl border border-line bg-white px-3 py-2.5">
        <p className="flex items-center gap-1.5 text-[12px] text-body">
          <span aria-hidden className="size-1.5 rounded-full bg-success" />
          <span className="font-semibold text-ink">Online</span> · Synced {facility.syncedAt}
        </p>
        <p className="mt-0.5 text-[11.5px] text-muted">
          {facility.name} · {facility.unit}
        </p>
      </div>
    </nav>
  );
}

function NavItem({ module, active, onNavigate }: { module: ModuleMeta; active: boolean; onNavigate?: (id: ModuleId) => void }) {
  const Icon = moduleIcons[module.id];
  const classes = cn(
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] transition-colors duration-200",
    active ? "bg-accent-600 font-semibold text-white shadow-[0_6px_16px_-8px_rgb(30_58_138/0.6)]" : "text-charcoal-700",
    onNavigate && !active && "hover:bg-white hover:text-ink",
  );
  const content = (
    <>
      <Icon aria-hidden className="size-[17px]" />
      {module.label}
    </>
  );
  return onNavigate ? (
    <button type="button" aria-current={active ? "page" : undefined} onClick={() => onNavigate(module.id)} className={classes}>
      {content}
    </button>
  ) : (
    <span aria-current={active ? "page" : undefined} className={classes}>
      {content}
    </span>
  );
}

export function AppHeader({ module, className }: { module: ModuleMeta; className?: string }) {
  return (
    <header className={cn("flex h-[76px] shrink-0 items-center gap-6 border-b border-line bg-white px-7", className)}>
      <div className="min-w-0">
        <p className="text-[12px] text-muted">{module.breadcrumb.join(" › ")}</p>
        {/* Not a heading element: the demo sits inside website sections and must not disturb their outline. */}
        <p className="mt-0.5 text-[22px] font-semibold tracking-[-0.02em] text-ink">{module.label}</p>
      </div>
      <div className="ml-auto flex h-10 w-[340px] items-center gap-2 rounded-lg border border-line bg-white px-3 text-[13px] text-subtle">
        <Search aria-hidden className="size-4" />
        Search patient by name, folder no. or NHIS ID
      </div>
      <span className="relative grid size-10 place-items-center rounded-full bg-mist text-charcoal-600">
        <Bell aria-hidden className="size-[18px]" />
        <span aria-hidden className="absolute right-2.5 top-2.5 size-2 rounded-full bg-signal-500 ring-2 ring-mist" />
        <span className="sr-only">Notifications</span>
      </span>
      <div className="flex items-center gap-3">
        <Avatar initials={module.staff.initials} />
        <div>
          <p className="text-[13.5px] font-semibold text-ink">{module.staff.name}</p>
          <p className="text-[12px] text-muted">{module.staff.role}</p>
        </div>
      </div>
    </header>
  );
}

/**
 * Compact (phone and narrow-card) application frame: a slim app bar with
 * the wordmark and staff role, and touch-friendly module chips that
 * scroll sideways inside the frame (never the page).
 */
export function CompactShell({
  module,
  onNavigate,
  children,
  className,
}: {
  module: ModuleMeta;
  onNavigate?: (id: ModuleId) => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full min-w-0 overflow-hidden bg-paper font-sans text-ink antialiased", className)}>
      <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-3">
        <div className="min-w-0 flex-1">
          <Wordmark size="sm" />
          <p className="mt-0.5 truncate text-[11.5px] text-muted">{module.breadcrumb.join(" › ")}</p>
        </div>
        <Avatar initials={module.staff.initials} size="sm" />
        <div className="hidden min-w-0 min-[400px]:block">
          <p className="truncate text-[12.5px] font-semibold text-ink">{module.staff.name}</p>
          <p className="truncate text-[11px] text-muted">{module.staff.role}</p>
        </div>
      </div>
      <nav aria-label="Applify EMR modules" className="border-b border-line bg-white">
        <ul className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 py-2">
          {modules.map((m) => {
            const Icon = moduleIcons[m.id];
            const active = m.id === module.id;
            const classes = cn(
              "flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] transition-colors duration-200",
              active ? "bg-accent-600 font-semibold text-white" : "bg-mist text-charcoal-700",
              onNavigate && !active && "hover:bg-cloud",
            );
            return (
              <li key={m.id} className="shrink-0">
                {onNavigate ? (
                  <button type="button" aria-current={active ? "page" : undefined} onClick={() => onNavigate(m.id)} className={classes}>
                    <Icon aria-hidden className="size-4" />
                    {m.label}
                  </button>
                ) : (
                  <span aria-current={active ? "page" : undefined} className={classes}>
                    <Icon aria-hidden className="size-4" />
                    {m.label}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="space-y-3 p-3">{children}</div>
    </div>
  );
}

/**
 * Full desktop application frame. `children` is the module workspace,
 * which fills the area beside the sidebar and below the header.
 */
export function AppShell({
  module,
  onNavigate,
  children,
  className,
}: {
  module: ModuleMeta;
  onNavigate?: (id: ModuleId) => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex bg-white font-sans text-ink antialiased", className)} style={{ width: APP_WIDTH, height: APP_HEIGHT }}>
      <Sidebar active={module.id} onNavigate={onNavigate} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader module={module} />
        <div className="min-h-0 flex-1 bg-paper p-6">{children}</div>
      </div>
    </div>
  );
}
