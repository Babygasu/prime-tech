/**
 * Applify EMR product demonstration: shared synthetic dataset.
 *
 * Structure, terminology and the clinical scenario follow the client-supplied
 * Applify EMR mockups (private-assets/applify-mockups). Every person, facility,
 * identifier and figure here is FICTIONAL demonstration data. Nothing is
 * fetched from, or sent to, any real system.
 *
 * One featured patient visit runs through all six modules and stays
 * internally consistent: triage vitals → consultation → lab results →
 * dispensing → bill → NHIS claim. Not every patient visits every module.
 */

export const DEMO_NOTICE = "Product demonstration · fictional data";

/* ------------------------------------------------------------------ */
/* Modules and navigation                                              */
/* ------------------------------------------------------------------ */

export type ModuleId = "triage" | "consultation" | "laboratory" | "pharmacy" | "accounts" | "claims";
export type NavGroup = "Clinical" | "Finance";

export type ModuleMeta = {
  id: ModuleId;
  label: string;
  group: NavGroup;
  /** Breadcrumb shown in the app header, as in the mockups. */
  breadcrumb: string[];
  /** One-line summary for website copy (neutral wording, see README). */
  summary: string;
  staff: StaffMember;
};

export type StaffMember = { name: string; role: string; initials: string };

export const facility = {
  name: "Demo Polyclinic",
  unit: "OPD",
  syncedAt: "08:14",
};

export const staff = {
  triage: { name: "P. Asamoah", role: "Triage Nurse (RGN)", initials: "PA" },
  doctor: { name: "Dr. E. Ansong", role: "Medical Officer", initials: "EA" },
  lab: { name: "L. Amankwah", role: "Medical Lab Scientist", initials: "LA" },
  pharmacy: { name: "B. Agyeman", role: "Pharmacist", initials: "BA" },
  accounts: { name: "C. Fosu", role: "Accounts Officer", initials: "CF" },
  claims: { name: "D. Acquah", role: "Claims Officer", initials: "DA" },
} satisfies Record<string, StaffMember>;

export const modules: ModuleMeta[] = [
  {
    id: "triage",
    label: "Triage",
    group: "Clinical",
    breadcrumb: ["Clinical", "Triage", "Morning OPD"],
    summary: "Record vital signs, assign a Ghana Triage Scale category and route the patient to a consulting room.",
    staff: staff.triage,
  },
  {
    id: "consultation",
    label: "Consultation",
    group: "Clinical",
    breadcrumb: ["Clinical", "Consulting Room 2"],
    summary: "Document SOAP notes, code diagnoses with ICD-10 and G-DRG, request investigations and prescribe.",
    staff: staff.doctor,
  },
  {
    id: "laboratory",
    label: "Laboratory",
    group: "Clinical",
    breadcrumb: ["Clinical", "Laboratory", "Result entry"],
    summary: "Work through the lab worklist, enter results against reference ranges and release validated results to the doctor.",
    staff: staff.lab,
  },
  {
    id: "pharmacy",
    label: "Pharmacy",
    group: "Clinical",
    breadcrumb: ["Clinical", "Pharmacy", "Dispensing"],
    summary: "Dispense prescriptions with batch and stock details, NHIS cover and counselling notes.",
    staff: staff.pharmacy,
  },
  {
    id: "accounts",
    label: "Accounts",
    group: "Finance",
    breadcrumb: ["Finance", "Billing & payments"],
    summary: "Bill services by department, split NHIS and patient amounts and receive payment by mobile money, cash or card.",
    staff: staff.accounts,
  },
  {
    id: "claims",
    label: "Claims",
    group: "Finance",
    breadcrumb: ["Finance", "NHIS Claims", "November 2026"],
    summary: "Prepare monthly NHIS claims batches, track pre-vetting and follow up rejected or queried claims.",
    staff: staff.claims,
  },
];

export const moduleById = Object.fromEntries(modules.map((m) => [m.id, m])) as Record<ModuleId, ModuleMeta>;

/* ------------------------------------------------------------------ */
/* Patients                                                            */
/* ------------------------------------------------------------------ */

export type Sex = "F" | "M";
export type Cover = "NHIS" | "Cash";

export type Patient = {
  id: string;
  name: string;
  initials: string;
  sex: Sex;
  age: number;
  cover: Cover;
  folderNo: string;
  /** Fictional NHIS number (9000 series is used for demo data only). */
  nhisNo?: string;
  nhisExpiry?: string;
};

export const patients = {
  esi: {
    id: "esi",
    name: "Esi Ampofo-Darkwa",
    initials: "EA",
    sex: "F",
    age: 34,
    cover: "NHIS",
    folderNo: "OPD/2026/04187",
    nhisNo: "9004 5821 7",
    nhisExpiry: "14/03/2027",
  },
  kojo: { id: "kojo", name: "Kojo Nartey", initials: "KN", sex: "M", age: 61, cover: "NHIS", folderNo: "OPD/2026/04188", nhisNo: "9003 3170 4" },
  abla: { id: "abla", name: "Abla Tetteh", initials: "AT", sex: "F", age: 4, cover: "NHIS", folderNo: "OPD/2026/04189", nhisNo: "9007 1246 0" },
  kwesi: { id: "kwesi", name: "Kwesi Annan-Yeboah", initials: "KA", sex: "M", age: 28, cover: "Cash", folderNo: "OPD/2026/04190" },
  afia: { id: "afia", name: "Afia Sarfoa Badu", initials: "AB", sex: "F", age: 47, cover: "NHIS", folderNo: "OPD/2026/04191", nhisNo: "9001 6088 2" },
  nii: { id: "nii", name: "Nii Ayitey Quartey", initials: "NQ", sex: "M", age: 72, cover: "NHIS", folderNo: "OPD/2026/04192", nhisNo: "9002 9015 6" },
  yaw: { id: "yaw", name: "Yaw Owiredu", initials: "YO", sex: "M", age: 52, cover: "NHIS", folderNo: "OPD/2026/04176", nhisNo: "9006 2214 9" },
  dzifa: { id: "dzifa", name: "Dzifa Agbeko", initials: "DA", sex: "F", age: 26, cover: "NHIS", folderNo: "OPD/2026/04181", nhisNo: "9005 7703 1" },
  naa: { id: "naa", name: "Naa Odarley Lamptey", initials: "NL", sex: "F", age: 39, cover: "NHIS", folderNo: "OPD/2026/04163", nhisNo: "9008 3392 5" },
  fiifi: { id: "fiifi", name: "Fiifi Eshun", initials: "FE", sex: "M", age: 44, cover: "NHIS", folderNo: "OPD/2026/04158", nhisNo: "9009 4410 8" },
} satisfies Record<string, Patient>;

export type PatientKey = keyof typeof patients;

/** The featured patient followed through every module. */
export const featured = patients.esi;

/* ------------------------------------------------------------------ */
/* Shared status vocabulary                                            */
/* ------------------------------------------------------------------ */

/**
 * Visual tones for status pills. Clinical and semantic colours from the
 * mockups are preserved (see ui.tsx); everything else uses site navy.
 */
export type Tone = "neutral" | "accent" | "success" | "warning" | "orange" | "danger";

/* ------------------------------------------------------------------ */
/* Triage                                                              */
/* ------------------------------------------------------------------ */

export type TriageCategory = "red" | "orange" | "yellow" | "green";

/** Ghana Triage Scale categories as shown in the triage mockup. */
export const triageScale: { id: TriageCategory; label: string; target: string }[] = [
  { id: "red", label: "Red", target: "Emergency · immediate" },
  { id: "orange", label: "Orange", target: "Very urgent · 10 min" },
  { id: "yellow", label: "Yellow", target: "Urgent · 60 min" },
  { id: "green", label: "Green", target: "Routine · 4 hrs" },
];

export type QueueEntry = {
  ticket: string;
  patient: PatientKey;
  status: { label: string; tone: Tone };
  waiting: string;
};

export const triageQueue: QueueEntry[] = [
  { ticket: "A14", patient: "esi", status: { label: "Orange", tone: "orange" }, waiting: "12 min" },
  { ticket: "A15", patient: "kojo", status: { label: "Pending", tone: "neutral" }, waiting: "9 min" },
  { ticket: "A16", patient: "abla", status: { label: "Pending", tone: "neutral" }, waiting: "7 min" },
  { ticket: "A17", patient: "kwesi", status: { label: "Pending", tone: "neutral" }, waiting: "5 min" },
  { ticket: "A18", patient: "afia", status: { label: "Pending", tone: "neutral" }, waiting: "3 min" },
  { ticket: "A19", patient: "nii", status: { label: "Pending", tone: "neutral" }, waiting: "1 min" },
];

export type Vital = {
  key: string;
  label: string;
  short: string;
  value: string;
  unit: string;
  /** Above the normal range (shown with a red ↑, as in the mockup). */
  high?: boolean;
};

export const vitals: Vital[] = [
  { key: "bp", label: "Blood pressure", short: "BP", value: "148 / 96", unit: "mmHg", high: true },
  { key: "temp", label: "Temperature", short: "Temp", value: "38.4", unit: "°C", high: true },
  { key: "pulse", label: "Pulse", short: "Pulse", value: "104", unit: "bpm", high: true },
  { key: "spo2", label: "SpO₂", short: "SpO₂", value: "97", unit: "%" },
  { key: "rr", label: "Resp. rate", short: "RR", value: "22", unit: "/min" },
  { key: "weight", label: "Weight", short: "Wt", value: "68.5", unit: "kg" },
  { key: "height", label: "Height", short: "Ht", value: "162", unit: "cm" },
  { key: "bmi", label: "BMI", short: "BMI", value: "26.1", unit: "kg/m²" },
];

export const triageRecord = {
  recordedAt: "08:12",
  recordedBy: "P. Asamoah (RGN)",
  category: "orange" as TriageCategory,
  chiefComplaint:
    "Fever and headache for 3 days, body pains, loss of appetite. Took paracetamol at home with little relief.",
  routeTo: "Consulting Room 2 — Dr. E. Ansong",
  allergies: "No known drug allergies",
};

/* ------------------------------------------------------------------ */
/* Consultation                                                        */
/* ------------------------------------------------------------------ */

export const consultationTabs = ["Clinical notes", "History", "Diagnosis", "Investigations", "Prescription", "Referral"] as const;

export const consultation = {
  room: "Consulting Room 2",
  presentingComplaint:
    "3-day history of fever, frontal headache, generalised body pains and anorexia. No vomiting, no diarrhoea. No recent travel.",
  examination:
    "Febrile (38.4°C), mildly pale, not jaundiced, well hydrated. Chest clear. Abdomen soft, no hepatosplenomegaly. BP 148/96.",
  diagnoses: [
    { icd10: "B54", name: "Uncomplicated malaria (pending RDT/MP)", gdrg: "OPDC06A", type: { label: "Provisional", tone: "accent" as Tone } },
    { icd10: "I10", name: "Essential hypertension — newly noted, for review", gdrg: "OPDC03A", type: { label: "Secondary", tone: "neutral" as Tone } },
  ],
  plan: "FBC, malaria RDT & blood film. Start ACT if positive. Repeat BP in 2 weeks; lifestyle counselling.",
  pastVisits: [
    { date: "12 Aug 2026", type: "OPD", note: "URTI · Amoxicillin" },
    { date: "03 Mar 2026", type: "ANC review", note: "Routine · no issues" },
    { date: "19 Nov 2025", type: "OPD", note: "Malaria (B54) · ACT" },
  ],
};

/* ------------------------------------------------------------------ */
/* Prescription (shared by Consultation, Pharmacy and Accounts)        */
/* ------------------------------------------------------------------ */

export const prescription = {
  rxNo: "RX-26-11-1194",
  prescribedAt: "08:57",
  items: [
    {
      medicine: "Artemether-Lumefantrine",
      strength: "80/480mg",
      form: "tablet",
      dosage: "1 tab BD × 3 days",
      qty: 6,
      batch: "AL24117 · 08/2027",
      stock: "412",
      cover: "NHIS",
      amount: 24.0,
    },
    {
      medicine: "Paracetamol",
      strength: "500mg",
      form: "tablet",
      dosage: "2 tabs TDS × 3 days",
      qty: 18,
      batch: "PC88021 · 02/2028",
      stock: "5,280",
      cover: "NHIS",
      amount: 3.6,
    },
  ],
  counselling:
    "Take ACT with fatty food. Complete full 3-day course even if feeling better. Return if vomiting or symptoms persist after 48 hrs.",
};

/* ------------------------------------------------------------------ */
/* Laboratory                                                          */
/* ------------------------------------------------------------------ */

export const labStats = { pending: 14, validated: 36 };

export type LabWorkItem = {
  ticket: string;
  patient: PatientKey;
  tests: string;
  status: { label: string; tone: Tone };
  time: string;
};

export const labWorklist: LabWorkItem[] = [
  { ticket: "L08", patient: "esi", tests: "FBC · Malaria RDT", status: { label: "Processing", tone: "warning" }, time: "08:31" },
  { ticket: "L07", patient: "yaw", tests: "Fasting blood sugar", status: { label: "Validated", tone: "success" }, time: "08:20" },
  { ticket: "L09", patient: "dzifa", tests: "Urine R/E", status: { label: "Received", tone: "accent" }, time: "08:40" },
  { ticket: "L10", patient: "kojo", tests: "Lipid profile · RFT", status: { label: "Awaiting sample", tone: "neutral" }, time: "08:44" },
  { ticket: "L11", patient: "abla", tests: "Hb · Sickling", status: { label: "Awaiting sample", tone: "neutral" }, time: "08:52" },
];

export const labRequest = {
  labNo: "LAB-26-11-0832",
  requestedBy: "Dr. E. Ansong",
  requestedAt: "08:24",
  sampleCollectedAt: "08:31",
  tabs: ["Full blood count", "Malaria RDT", "Blood film"] as const,
  analyser: "Haematology analyser",
  performedBy: "L. Amankwah (MLS)",
};

export type LabFlag = "H" | "L" | null;

export const fbcResults: { parameter: string; result: string; unit: string; range: string; flag: LabFlag }[] = [
  { parameter: "Haemoglobin (Hb)", result: "10.8", unit: "g/dL", range: "11.5 – 16.5", flag: "L" },
  { parameter: "White blood cells (WBC)", result: "11.6", unit: "× 10⁹/L", range: "4.0 – 11.0", flag: "H" },
  { parameter: "Neutrophils", result: "74", unit: "%", range: "40 – 70", flag: "H" },
  { parameter: "Lymphocytes", result: "19", unit: "%", range: "20 – 45", flag: "L" },
  { parameter: "Platelets", result: "142", unit: "× 10⁹/L", range: "150 – 450", flag: "L" },
  { parameter: "Haematocrit (HCT)", result: "33.1", unit: "%", range: "36 – 46", flag: "L" },
  { parameter: "MCV", result: "82", unit: "fL", range: "80 – 100", flag: null },
  { parameter: "MCH", result: "27.4", unit: "pg", range: "27 – 32", flag: null },
];

export const malariaRdt = { result: "POSITIVE — P. falciparum", positive: true };
export const labComment = "Mild anaemia with neutrophilia. Correlate clinically.";

/* ------------------------------------------------------------------ */
/* Pharmacy                                                            */
/* ------------------------------------------------------------------ */

export const prescriptionQueue: { patient: PatientKey; items: number; cover: Cover; status: { label: string; tone: Tone }; time: string }[] = [
  { patient: "esi", items: 2, cover: "NHIS", status: { label: "To dispense", tone: "accent" }, time: "08:58" },
  { patient: "yaw", items: 3, cover: "NHIS", status: { label: "To dispense", tone: "accent" }, time: "08:49" },
  { patient: "kwesi", items: 1, cover: "Cash", status: { label: "Awaiting payment", tone: "warning" }, time: "08:46" },
  { patient: "afia", items: 4, cover: "NHIS", status: { label: "Dispensed", tone: "success" }, time: "08:30" },
  { patient: "nii", items: 2, cover: "NHIS", status: { label: "Dispensed", tone: "success" }, time: "08:12" },
];

export const stockAlerts: { item: string; detail: string; status: { label: string; tone: Tone } }[] = [
  { item: "Amoxicillin 500mg caps", detail: "38 left · reorder at 200", status: { label: "Low", tone: "danger" } },
  { item: "Metformin 500mg tabs", detail: "120 left · reorder at 300", status: { label: "Reorder", tone: "orange" } },
  { item: "ORS sachets", detail: "Expires 12/2026", status: { label: "Expiring", tone: "warning" } },
];

export const pharmacyToday = [
  { label: "Prescriptions", value: "58" },
  { label: "Dispensed", value: "47" },
  { label: "NHIS items", value: "121" },
  { label: "Cash sales", value: "GH₵ 1,842.50" },
];

/* ------------------------------------------------------------------ */
/* Accounts                                                            */
/* ------------------------------------------------------------------ */

export const accountsStats = [
  { label: "Today's revenue", value: "GH₵ 18,420", note: { text: "▲ 12% vs last Monday", tone: "success" as Tone } },
  { label: "NHIS billed", value: "GH₵ 12,960", note: { text: "142 encounters", tone: "success" as Tone } },
  { label: "Cash & MoMo", value: "GH₵ 5,460", note: { text: "61 receipts", tone: "success" as Tone } },
  { label: "Outstanding bills", value: "GH₵ 2,315", note: { text: "▼ 9 patients", tone: "danger" as Tone } },
];

export type BillLine = { service: string; dept: string; qty: number; tariff: number; nhis: number | null; patient: number | null };

export const bill = {
  invoiceNo: "INV-26-11-3307",
  lines: [
    { service: "OPD consultation", dept: "OPD", qty: 1, tariff: 45.0, nhis: 45.0, patient: null },
    { service: "Full blood count", dept: "Laboratory", qty: 1, tariff: 35.0, nhis: 35.0, patient: null },
    { service: "Malaria RDT", dept: "Laboratory", qty: 1, tariff: 15.0, nhis: 15.0, patient: null },
    { service: "Artemether-Lumefantrine 80/480", dept: "Pharmacy", qty: 6, tariff: 24.0, nhis: 24.0, patient: null },
    { service: "Paracetamol 500mg", dept: "Pharmacy", qty: 18, tariff: 3.6, nhis: 3.6, patient: null },
    { service: "Folder / card replacement", dept: "Records", qty: 1, tariff: 10.0, nhis: null, patient: 10.0 },
  ] satisfies BillLine[],
  totals: { nhis: 122.6, patient: 10.0 },
};

export const paymentMethods = ["Mobile money", "Cash", "Card"] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export const payment = {
  amountDue: 10.0,
  /** Masked fictional number; no network or provider is named. */
  mobileNumber: "024 ••• 6631",
};

export const recentTransactions: { patient: PatientKey; ref: string; time: string; amount: number; method: "MoMo" | "Cash" | "NHIS" }[] = [
  { patient: "yaw", ref: "Receipt RCT-5521", time: "08:51", amount: 60.0, method: "MoMo" },
  { patient: "kwesi", ref: "Receipt RCT-5520", time: "08:47", amount: 185.0, method: "Cash" },
  { patient: "afia", ref: "NHIS", time: "08:33", amount: 214.5, method: "NHIS" },
  { patient: "naa", ref: "Receipt RCT-5519", time: "08:20", amount: 95.0, method: "MoMo" },
  { patient: "nii", ref: "NHIS", time: "08:12", amount: 132.0, method: "NHIS" },
  { patient: "fiifi", ref: "Receipt RCT-5518", time: "08:04", amount: 40.0, method: "Cash" },
];

/* ------------------------------------------------------------------ */
/* Claims                                                              */
/* ------------------------------------------------------------------ */

export const claimsStats = [
  { label: "Claims this month", value: "3,418", note: { text: "November 2026", tone: "success" as Tone } },
  { label: "Amount claimed", value: "GH₵ 642,180", note: { text: "▲ 6% vs Oct", tone: "success" as Tone } },
  { label: "Vetted & accepted", value: "94.2%", note: { text: "Pre-vetting", tone: "success" as Tone } },
  { label: "Rejected / queried", value: "198", note: { text: "GH₵ 37,240 at risk", tone: "danger" as Tone } },
];

export type ClaimStatus = "Ready" | "Vetted" | "Query" | "Rejected" | "Submitted";

export const claimStatusTone: Record<ClaimStatus, Tone> = {
  Ready: "accent",
  Vetted: "success",
  Query: "orange",
  Rejected: "danger",
  Submitted: "neutral",
};

export const claimsBatch = {
  month: "November 2026",
  deadline: "14 Dec 2026",
  readyCount: 412,
  selectedTotal: "GH₵ 71,904.30",
  claims: [
    { id: "CLM-26-11-0412", patient: "esi", gdrg: "OPDC06A", amount: 122.6, status: "Ready", selected: true },
    { id: "CLM-26-11-0411", patient: "yaw", gdrg: "OPDC03A", amount: 96.4, status: "Ready", selected: true },
    { id: "CLM-26-11-0398", patient: "afia", gdrg: "OPDC21A", amount: 214.5, status: "Vetted", selected: false },
    { id: "CLM-26-11-0387", patient: "nii", gdrg: "MEDI32A", amount: 1284.0, status: "Query", selected: false },
    { id: "CLM-26-11-0375", patient: "naa", gdrg: "OPDC06A", amount: 118.2, status: "Vetted", selected: false },
    { id: "CLM-26-11-0361", patient: "dzifa", gdrg: "OBGY01A", amount: 842.0, status: "Rejected", selected: false },
    { id: "CLM-26-11-0344", patient: "fiifi", gdrg: "OPDC09A", amount: 88.7, status: "Submitted", selected: false },
  ] as { id: string; patient: PatientKey; gdrg: string; amount: number; status: ClaimStatus; selected: boolean }[],
};

export const batchProgress = [
  { label: "Captured", value: 3418, of: 3418, tone: "accent" as Tone },
  { label: "Pre-vetted", value: 3206, of: 3418, tone: "accent" as Tone },
  { label: "Submitted", value: 2794, of: 3418, tone: "success" as Tone },
  { label: "Paid", value: 1960, of: 3418, tone: "success" as Tone },
];

export const rejectionReasons = [
  { reason: "Expired membership", detail: "Eligibility at date of service", count: 61 },
  { reason: "Diagnosis–medicine mismatch", detail: "ACT without positive RDT/MP", count: 47 },
  { reason: "Duplicate claim", detail: "Same encounter billed twice", count: 38 },
  { reason: "Missing attending prescriber", detail: "Prescriber ID not captured", count: 29 },
];

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

/** "GH₵ 1,284.00" (the mockups use the Ghana cedi sign with a space). */
export function cedi(amount: number) {
  // Formatted by hand so server and browser output match exactly (no locale differences).
  const [whole, pesewas] = amount.toFixed(2).split(".");
  return `GH₵ ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${pesewas}`;
}

export function patientLine(p: Patient, extra?: string[]) {
  return [p.sex === "F" ? "Female" : "Male", `${p.age} yrs`, ...(extra ?? [])].join(" · ");
}
