// Installer empanelment and site inspections: types, rules and sample data (RFP section 7C).
import type { AuditEntry } from "./clearance";
import type { Role } from "./mock-data";

export type InstallerDoc = {
  name: string;
  /** Empty when the installer has not sent the document yet. */
  expiresOn: string;
  file: string;
  /** New copy that waits for a check by DNRE. The old copy stays in force until then. */
  renewal?: { file: string; expiresOn: string };
};

export type InstallerStatus = "Applied" | "Empanelled" | "Suspended";

export type Installer = {
  id: string;
  userId?: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  area: string;
  categories: string[];
  status: InstallerStatus;
  documents: InstallerDoc[];
  /** One score (1 to 5) for each accepted inspection of this installer's work. */
  scores: number[];
  log: AuditEntry[];
};

export type Photo = { name: string; takenAt: string; src?: string; lat?: number; lng?: number; accuracy?: number };
export type CheckAnswer = "Yes" | "No" | "Not applicable";

export type Report = {
  visitedOn: string;
  capacity: string;
  checks: Record<string, CheckAnswer>;
  score: number;
  remarks: string;
  photos: Photo[];
};

export type Inspection = {
  id: string;
  applicationId: string;
  scheme: string;
  category: string;
  applicant: string;
  location: string;
  capacity: string;
  /** Installer that did the work. */
  installerId: string;
  /** Empanelled firm that inspects the work. */
  inspectorId?: string;
  dueOn?: string;
  status: "To assign" | "Assigned" | "Report sent" | "Accepted";
  /** Reason when DNRE sends the report back. */
  note?: string;
  report?: Report;
  log: AuditEntry[];
};

export type FieldWork = { installers: Installer[]; inspections: Inspection[] };
export type FieldActor = { id: string; name: string; role: Role };

export const checklist = [
  "The capacity is the same as in the application",
  "The equipment agrees with the invoice and the approved list",
  "The electrical safety and the earthing are correct",
  "The structure and the mounting are secure",
  "The system operates correctly",
];
export const requiredDocuments = ["Electrical contractor licence", "GST registration certificate", "Insurance policy"];
export const workCategories = ["Solar", "EV", "Biogas"];

const DAY = 24 * 60 * 60 * 1000;
/** Calendar date in Goa, as YYYY-MM-DD. */
export const dateInGoa = (d: Date | string | number) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export function docState(doc: InstallerDoc, now = Date.now()) {
  if (!doc.expiresOn) return "Missing";
  if (doc.expiresOn < dateInGoa(now)) return "Expired";
  return doc.expiresOn <= dateInGoa(now + 30 * DAY) ? "Expires soon" : "Valid";
}

export const documentsInForce = (i: Installer, now = Date.now()) =>
  i.documents.every((d) => !["Missing", "Expired"].includes(docState(d, now)));

export const canWork = (i: Installer, now = Date.now()) => i.status === "Empanelled" && documentsInForce(i, now);

export const rating = (i: Installer) =>
  i.scores.length ? Math.round((i.scores.reduce((s, x) => s + x, 0) / i.scores.length) * 10) / 10 : null;

export const isLate = (x: Inspection, now = Date.now()) =>
  x.status === "Assigned" && !!x.dueOn && x.dueOn < dateInGoa(now);

/** Firms that can inspect this work. An installer cannot inspect its own work. */
export const inspectorsFor = (s: FieldWork, x: Inspection, now = Date.now()) =>
  s.installers.filter((i) => i.id !== x.installerId && i.categories.includes(x.category) && canWork(i, now));

const isStaff = (a: FieldActor) => a.role === "officer" || a.role === "admin";
function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}

export type InspectionAction =
  | { type: "assign"; inspectorId: string; dueOn: string }
  | { type: "report"; report: Report }
  | { type: "accept" }
  | { type: "return"; note: string };

export function applyInspection(s: FieldWork, id: string, action: InspectionAction, actor: FieldActor, now = new Date()): FieldWork {
  const x = s.inspections.find((i) => i.id === id);
  check(x, "This inspection does not exist.");
  let change: Partial<Inspection>;
  let log: string;
  let note: string | undefined;
  let installers = s.installers;

  switch (action.type) {
    case "assign": {
      check(isStaff(actor) && ["To assign", "Assigned"].includes(x.status), "You cannot assign this inspection.");
      const firm = inspectorsFor(s, x, now.getTime()).find((i) => i.id === action.inspectorId);
      check(firm, "Choose an empanelled firm from the list.");
      check(action.dueOn >= dateInGoa(now), "Choose today or a later date.");
      change = { status: "Assigned", inspectorId: firm.id, dueOn: action.dueOn, note: undefined };
      log = `Assigned to ${firm.name}`;
      break;
    }
    case "report": {
      const { report } = action;
      const firm = s.installers.find((i) => i.id === x.inspectorId);
      check(x.status === "Assigned" && firm?.userId === actor.id, "This inspection is not assigned to you.");
      check(checklist.every((c) => report.checks[c]), "Answer all the checks.");
      check(report.score >= 1 && report.score <= 5, "Give a score from 1 to 5.");
      check(report.visitedOn && report.visitedOn <= dateInGoa(now), "Enter the date of your visit. It cannot be in the future.");
      check(report.photos.length > 0, "Add at least one photograph of the site.");
      check(report.remarks.trim() || !Object.values(report.checks).includes("No"), "Write remarks to explain each answer that is “No”.");
      change = { status: "Report sent", report, note: undefined };
      log = "Inspection report sent";
      break;
    }
    case "accept":
      check(isStaff(actor) && x.status === "Report sent", "There is no report to accept.");
      change = { status: "Accepted" };
      log = "Inspection report accepted";
      installers = s.installers.map((i) => (i.id === x.installerId ? { ...i, scores: [...i.scores, x.report!.score] } : i));
      break;
    case "return":
      check(isStaff(actor) && x.status === "Report sent", "There is no report to send back.");
      note = action.note.trim();
      check(note, "Write the reason before you send the report back.");
      change = { status: "Assigned", note };
      log = "Report sent back to the inspector";
      break;
  }

  const entry: AuditEntry = { at: now.toISOString(), actor: actor.name, action: log, note };
  return {
    installers,
    inspections: s.inspections.map((i) => (i === x ? { ...i, ...change, log: [...i.log, entry] } : i)),
  };
}

export type InstallerAction =
  | { type: "profile"; profile: Pick<Installer, "name" | "contact" | "phone" | "email" | "area" | "categories"> }
  | { type: "renew"; doc: string; file: string; expiresOn: string }
  | { type: "accept-renewal"; doc: string }
  | { type: "status"; status: "Empanelled" | "Suspended"; note?: string };

export function applyInstaller(s: FieldWork, id: string, action: InstallerAction, actor: FieldActor, now = new Date()): FieldWork {
  const firm = s.installers.find((i) => i.id === id);
  check(firm && (isStaff(actor) || (actor.role === "installer" && firm.userId === actor.id)), "You cannot change this installer.");
  const setDoc = (name: string, change: (d: InstallerDoc) => InstallerDoc) => {
    check(firm.documents.some((d) => d.name === name), "This document does not exist.");
    return { documents: firm.documents.map((d) => (d.name === name ? change(d) : d)) };
  };
  let change: Partial<Installer>;
  let log: string;
  let note: string | undefined;

  switch (action.type) {
    case "profile":
      check(action.profile.categories.length > 0, "Choose at least one type of work.");
      change = action.profile;
      log = "Profile changed";
      break;
    case "renew":
      check(action.expiresOn > dateInGoa(now), "Enter an expiry date in the future.");
      change = setDoc(action.doc, (d) => ({ ...d, renewal: { file: action.file, expiresOn: action.expiresOn } }));
      log = `New copy sent: ${action.doc}`;
      break;
    case "accept-renewal":
      check(isStaff(actor), "Only DNRE can accept a document.");
      change = setDoc(action.doc, (d) => {
        check(d.renewal, "There is no new copy to accept.");
        return { name: d.name, ...d.renewal };
      });
      log = `New copy accepted: ${action.doc}`;
      break;
    case "status":
      check(isStaff(actor), "Only DNRE can change the empanelment.");
      check(action.status === "Suspended" || documentsInForce(firm, now.getTime()), "Accept all documents before you empanel this firm.");
      note = action.note?.trim() || undefined;
      check(action.status === "Empanelled" || note, "Write the reason for the suspension.");
      change = { status: action.status };
      log = action.status === "Empanelled" ? "Firm empanelled" : "Empanelment suspended";
      break;
  }

  const entry: AuditEntry = { at: now.toISOString(), actor: actor.name, action: log, note };
  return { ...s, installers: s.installers.map((i) => (i === firm ? { ...i, ...change, log: [...i.log, entry] } : i)) };
}

export const newInstaller = (id: string, profile: Pick<Installer, "name" | "contact" | "phone" | "email" | "area" | "categories">, actor: FieldActor, now = new Date()): Installer => ({
  ...profile,
  id,
  status: "Applied",
  documents: requiredDocuments.map((name) => ({ name, expiresOn: "", file: "" })),
  scores: [],
  log: [{ at: now.toISOString(), actor: actor.name, action: "Firm added" }],
});

// ---- Sample data. The firms, scores and check items are not real. DNRE must confirm the rules. ----

export function seedFieldWork(now = Date.now()): FieldWork {
  const day = (offset: number) => dateInGoa(now + offset * DAY);
  const at = (offset: number) => new Date(now + offset * DAY).toISOString();
  const docs = (...expiry: number[]): InstallerDoc[] =>
    requiredDocuments.map((name, i) => ({ name, expiresOn: day(expiry[i]), file: `${name}.pdf` }));
  const firm = (
    n: number,
    name: string,
    contact: string,
    area: string,
    categories: string[],
    documents: InstallerDoc[],
    scores: number[],
    status: InstallerStatus = "Empanelled"
  ): Installer => ({
    id: `EMP-${new Date(now).getFullYear()}-${String(n).padStart(4, "0")}`,
    name,
    contact,
    phone: `98220 0000${n}`,
    email: `firm${n}@example.com`,
    area,
    categories,
    status,
    documents,
    scores,
    log: [{ at: at(-90), actor: "Ramakant Desai", action: status === "Applied" ? "Application received" : "Firm empanelled" }],
  });

  const installers = [
    { ...firm(1, "Sahyadri Demo Solar", "Sanjay Prabhu", "South Goa", ["Solar", "EV"], docs(210, 400, 18), [4, 5, 4]), userId: "usr-401" },
    firm(2, "Mandovi Demo Energy", "Contact person 2", "North Goa", ["Solar"], docs(-6, 300, 120), [3, 4, 3]),
    firm(3, "Zuari Demo EV Systems", "Contact person 3", "All of Goa", ["EV", "Solar"], docs(150, 365, 95), [5, 4]),
    firm(4, "Chapora Demo Biogas", "Contact person 4", "North Goa", ["Biogas"], docs(280, 365, 330), [], "Applied"),
  ];
  const [sahyadri, mandovi, zuari] = installers.map((i) => i.id);

  const report = (daysAgo: number, capacity: string, score: number, lat: number, lng: number, remarks: string): Report => ({
    visitedOn: day(-daysAgo),
    capacity,
    checks: Object.fromEntries(checklist.map((c) => [c, "Yes"])),
    score,
    remarks,
    photos: [{ name: "Sample photograph of the site.jpg", takenAt: at(-daysAgo), lat, lng, accuracy: 9 }],
  });
  const visit = (n: number, x: Omit<Inspection, "id" | "log" | "category"> & { category?: string }): Inspection => ({
    category: "Solar",
    ...x,
    id: `INS-${new Date(now).getFullYear()}-${String(n).padStart(4, "0")}`,
    log: [{ at: at(-14), actor: "System", action: "Inspection requested" }],
  });

  return {
    installers,
    inspections: [
      visit(16, {
        applicationId: "APP-2025-0518",
        scheme: "EV Charging Infrastructure Incentive",
        category: "EV",
        applicant: "Shilpa Kamat",
        location: "Panaji",
        capacity: "4 charging points (22 kW each)",
        installerId: zuari,
        status: "To assign",
      }),
      visit(15, {
        applicationId: "APP-2025-0601",
        scheme: "Solar Pump Scheme for Farmers (PM-KUSUM)",
        applicant: "Aarav Naik",
        location: "Quepem",
        capacity: "5 HP AC pump",
        installerId: mandovi,
        inspectorId: sahyadri,
        dueOn: day(3),
        status: "Assigned",
      }),
      visit(14, {
        applicationId: "APP-2025-0588",
        scheme: "Rooftop Solar Subsidy for Residential Consumers",
        applicant: "Shilpa Kamat",
        location: "Fatorda, Margao",
        capacity: "4 kW",
        installerId: sahyadri,
        inspectorId: zuari,
        dueOn: day(-1),
        status: "Report sent",
        report: report(2, "4 kW", 4, 15.2893, 73.9626, "The cable cover near the inverter is loose. The installer corrected it during the visit."),
      }),
      visit(9, {
        applicationId: "APP-2025-0301",
        scheme: "Rooftop Solar Subsidy for Residential Consumers",
        applicant: "Aarav Naik",
        location: "Mapusa",
        capacity: "3 kW",
        installerId: mandovi,
        inspectorId: sahyadri,
        dueOn: day(-60),
        status: "Accepted",
        report: report(62, "3 kW", 3, 15.5937, 73.8142, "The system operates correctly."),
      }),
    ],
  };
}
