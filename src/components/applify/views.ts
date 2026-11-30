/**
 * Registry of the six Applify EMR demonstration modules: the desktop
 * workspace (inside AppShell) and the compact phone layout for each.
 */

import type { ComponentType } from "react";
import type { ModuleId } from "./data";
import type { DemoControls } from "./useApplifyDemo";
import { TriageCompact, TriageFull } from "./modules/Triage";
import { ConsultationCompact, ConsultationFull } from "./modules/Consultation";
import { LaboratoryCompact, LaboratoryFull } from "./modules/Laboratory";
import { PharmacyCompact, PharmacyFull } from "./modules/Pharmacy";
import { AccountsCompact, AccountsFull } from "./modules/Accounts";
import { ClaimsCompact, ClaimsFull } from "./modules/Claims";

export type ModuleView = ComponentType<{ demo?: DemoControls }>;

export const moduleViews: Record<ModuleId, { Full: ModuleView; Compact: ModuleView }> = {
  triage: { Full: TriageFull, Compact: TriageCompact },
  consultation: { Full: ConsultationFull, Compact: ConsultationCompact },
  laboratory: { Full: LaboratoryFull, Compact: LaboratoryCompact },
  pharmacy: { Full: PharmacyFull, Compact: PharmacyCompact },
  accounts: { Full: AccountsFull, Compact: AccountsCompact },
  claims: { Full: ClaimsFull, Compact: ClaimsCompact },
};
