// Single Window Clearance: types, workflow rules and sample data (RFP section 7B).
import type { Role } from "./mock-data";

export type Authority = {
  name: string;
  mode: "API" | "Email";
  followUpDays: number;
  escalateTo: string;
};

export type ClearanceType = {
  id: string;
  name: string;
  description: string;
  section: string;
  fee: number;
  slaDays: number;
  documents: string[];
  authorities: Authority[];
  directorApproval: boolean;
  active: boolean;
};

export type ClearanceStatus =
  | "Submitted"
  | "Under Review"
  | "Referred"
  | "Objection Raised"
  | "Cleared"
  | "Rejected";

export type Referral = {
  ref: string;
  authority: Authority;
  sentOn: string;
  dueOn: string;
  outcome?: "Concurred" | "Declined";
  repliedOn?: string;
};

export type ClearanceItem = {
  id: string;
  /** Copy of the rule at submission. Later edits in the type master do not change open requests. */
  type: ClearanceType;
  status: ClearanceStatus;
  referrals: Referral[];
  recommended?: boolean;
  /** Latest objection or rejection reason. */
  reason?: string;
  finalisedOn?: string;
  clearanceNo?: string;
};

export type AuditEntry = { at: string; actor: string; action: string; clearance?: string; note?: string };

export type Project = {
  name: string;
  capacity: string;
  location: string;
  taluka: string;
  consumerNo: string;
};

export type ClearanceRequest = {
  id: string;
  applicantId: string;
  applicantName: string;
  contact: string;
  submittedOn: string;
  project: Project;
  documents: Record<string, string>;
  items: ClearanceItem[];
  audit: AuditEntry[];
};

export type ClearanceState = {
  types: ClearanceType[];
  requests: ClearanceRequest[];
  configLog: AuditEntry[];
};

export type Actor = { id: string; name: string; role: Role };

export type ClearanceAction =
  | "start"
  | "observe"
  | "refer"
  | "remind"
  | "concur"
  | "decline"
  | "object"
  | "respond"
  | "recommend"
  | "clear"
  | "reject";

const DAY = 24 * 60 * 60 * 1000;
const NOTE_REQUIRED: ClearanceAction[] = ["observe", "decline", "object", "respond", "reject"];

export const needsNote = (action: ClearanceAction) => NOTE_REQUIRED.includes(action);
export const isFinal = (item: ClearanceItem) => item.status === "Cleared" || item.status === "Rejected";
export const isComplete = (req: ClearanceRequest) => req.items.every(isFinal);
export const hasCertificate = (req: ClearanceRequest) =>
  isComplete(req) && req.items.some((i) => i.status === "Cleared");
export const certificateNo = (req: ClearanceRequest) => `DNRE/${req.id.replaceAll("-", "/")}`;
export const openReferral = (item: ClearanceItem) => item.referrals.find((r) => !r.outcome);

export const projectTitle = (p: Project) => `${p.name}, ${p.capacity}`;

/** First authority in the route that has not concurred yet. */
export const nextAuthority = (item: ClearanceItem) =>
  item.type.authorities.find(
    (a) => !item.referrals.some((r) => r.authority.name === a.name && r.outcome === "Concurred")
  );

export function statusLabel(item: ClearanceItem) {
  if (item.status === "Under Review") return "Under Review by DNRE";
  if (item.status === "Referred") return `Referred to ${openReferral(item)?.authority.name}`;
  return item.status;
}

// ponytail: calendar days, and the clock does not stop during an objection. Change here when DNRE fixes the SLA rule.
export function sla(req: ClearanceRequest, item: ClearanceItem, now = Date.now()) {
  const end = item.finalisedOn ? Date.parse(item.finalisedOn) : now;
  const days = Math.floor((end - Date.parse(req.submittedOn)) / DAY);
  return { days, left: item.type.slaDays - days, overdue: days > item.type.slaDays };
}

export function allowedActions(item: ClearanceItem, role: Role): ClearanceAction[] {
  if (role === "applicant") return item.status === "Objection Raised" ? ["respond"] : [];
  if (role !== "officer" && role !== "admin") return [];
  switch (item.status) {
    case "Submitted":
      return ["start"];
    case "Referred":
      return ["concur", "decline", "remind", "observe"];
    case "Objection Raised":
      return ["observe"];
    case "Under Review":
      if (nextAuthority(item)) return ["refer", "object", "reject", "observe"];
      if (item.type.directorApproval && !item.recommended) return ["recommend", "object", "reject", "observe"];
      if (item.type.directorApproval && role !== "admin") return ["observe"];
      return ["clear", "object", "reject", "observe"];
    default:
      return [];
  }
}

/** True when this role must do the next step. */
export const needsAction = (item: ClearanceItem, role: Role) =>
  role === "applicant"
    ? item.status === "Objection Raised"
    : role === "admin"
      ? item.status === "Under Review" && !!item.recommended
      : item.status === "Submitted" || (item.status === "Under Review" && !item.recommended);

export function applyAction(
  req: ClearanceRequest,
  itemId: string,
  action: ClearanceAction,
  actor: Actor,
  note = "",
  now = new Date()
): ClearanceRequest {
  const item = req.items.find((i) => i.id === itemId);
  if (!item || !allowedActions(item, actor.role).includes(action)) {
    throw new Error("This action is not available for this clearance.");
  }
  note = note.trim();
  if (needsNote(action) && !note) throw new Error("Write remarks before you continue.");

  const at = now.toISOString();
  const pending = openReferral(item);
  const reply = (outcome: Referral["outcome"]) =>
    item.referrals.map((r) => (r === pending ? { ...r, outcome, repliedOn: at } : r));

  let change: Partial<ClearanceItem> = {};
  let log = "";
  switch (action) {
    case "start":
      change = { status: "Under Review" };
      log = `Review started by ${item.type.section}`;
      break;
    case "observe":
      log = "Observation recorded";
      break;
    case "refer": {
      const authority = nextAuthority(item)!;
      const referral: Referral = {
        ref: `${req.id}/${item.id}/R${item.referrals.length + 1}`,
        authority,
        sentOn: at,
        dueOn: new Date(now.getTime() + authority.followUpDays * DAY).toISOString(),
      };
      change = { status: "Referred", referrals: [...item.referrals, referral] };
      log = `Referred to ${authority.name} (${referral.ref})`;
      break;
    }
    case "remind":
      log = `Reminder sent to ${pending!.authority.name}`;
      break;
    case "concur":
      change = { status: "Under Review", referrals: reply("Concurred") };
      log = `Concurrence received from ${pending!.authority.name}`;
      break;
    case "decline":
      change = { status: "Under Review", referrals: reply("Declined") };
      log = `Concurrence declined by ${pending!.authority.name}`;
      break;
    case "object":
      change = { status: "Objection Raised", reason: note, recommended: false };
      log = "Objection raised";
      break;
    case "respond":
      change = { status: "Under Review", reason: undefined };
      log = "Applicant responded to objection";
      break;
    case "recommend":
      change = { recommended: true };
      log = "Recommended to the Director for approval";
      break;
    case "clear":
      change = { status: "Cleared", finalisedOn: at, clearanceNo: `${certificateNo(req)}/${item.id}` };
      log = "Clearance granted";
      break;
    case "reject":
      change = { status: "Rejected", finalisedOn: at, reason: note };
      log = "Clearance rejected";
      break;
  }

  return {
    ...req,
    items: req.items.map((i) => (i === item ? { ...i, ...change } : i)),
    audit: [...req.audit, { at, actor: actor.name, action: log, clearance: item.type.name, note: note || undefined }],
  };
}

export function createRequest(
  input: Pick<ClearanceRequest, "contact" | "project" | "documents" | "applicantName"> & { types: ClearanceType[] },
  seq: number,
  actor: Actor,
  now = new Date()
): ClearanceRequest {
  const at = now.toISOString();
  const { types, ...details } = input;
  return {
    ...details,
    id: `SWC-${now.getFullYear()}-${String(seq).padStart(4, "0")}`,
    applicantId: actor.id,
    submittedOn: at,
    items: types.map((type, i) => ({ id: String(i + 1), type, status: "Submitted", referrals: [] })),
    audit: [
      { at, actor: actor.name, action: "Request submitted" },
      ...types.map((t) => ({ at, actor: "System", action: `Routed to ${t.section}`, clearance: t.name })),
    ],
  };
}

/** Next number for IDs such as SWC-2026-0044. */
export const nextSeq = (rows: { id: string }[]) =>
  Math.max(0, ...rows.map((r) => Number(r.id.split("-")[2]))) + 1;

// ---- Sample data. DNRE must confirm the clearances, sections, fees, timelines and authorities. ----

const electricity = (followUpDays: number): Authority => ({
  name: "Electricity Department",
  mode: "API",
  followUpDays,
  escalateTo: "Executive Engineer, Electricity Department",
});

export const seedTypes: ClearanceType[] = [
  {
    id: "CT-01",
    name: "Rooftop solar net-metering approval",
    description: "Approval to connect a rooftop solar system through a net meter and export surplus power.",
    section: "Solar Section",
    fee: 500,
    slaDays: 15,
    documents: ["Electricity bill (latest)", "Aadhaar card", "Proof of ownership or NOC", "Single-line diagram"],
    authorities: [electricity(5)],
    directorApproval: false,
    active: true,
  },
  {
    id: "CT-02",
    name: "Grid connectivity no-objection",
    description: "No-objection to connect a renewable energy system to the distribution grid.",
    section: "Grid Integration Section",
    fee: 1000,
    slaDays: 21,
    documents: [
      "Electricity bill (latest)",
      "Proof of ownership or NOC",
      "Single-line diagram",
      "Inverter and module test certificates",
    ],
    authorities: [electricity(7)],
    directorApproval: true,
    active: true,
  },
  {
    id: "CT-03",
    name: "Ground-mounted solar site clearance",
    description: "Site clearance for a ground-mounted solar plant, with land-use and local body concurrence.",
    section: "Solar Section",
    fee: 2500,
    slaDays: 30,
    documents: ["Land records (Form I & XIV)", "Site plan", "Project report", "Proof of ownership or NOC"],
    authorities: [
      {
        name: "Town and Country Planning Department",
        mode: "Email",
        followUpDays: 10,
        escalateTo: "Chief Town Planner",
      },
      {
        name: "Village Panchayat or Municipality",
        mode: "Email",
        followUpDays: 10,
        escalateTo: "Block Development Officer or Chief Officer",
      },
    ],
    directorApproval: true,
    active: true,
  },
  {
    id: "CT-04",
    name: "Biogas plant installation clearance",
    description: "Clearance to install a family-type or community biogas plant. DNRE decides this internally.",
    section: "Bio-Energy Section",
    fee: 0,
    slaDays: 10,
    documents: ["Aadhaar card", "Land document", "Photograph of installation site"],
    authorities: [],
    directorApproval: false,
    active: true,
  },
  {
    id: "CT-05",
    name: "EV charging station clearance",
    description: "Clearance for a public or private EV charging station, with an electrical safety check.",
    section: "EV Section",
    fee: 1000,
    slaDays: 20,
    documents: [
      "Business registration certificate",
      "Site ownership or lease deed",
      "Equipment specifications",
      "Single-line diagram",
    ],
    authorities: [
      { name: "Chief Electrical Inspector", mode: "Email", followUpDays: 7, escalateTo: "Secretary (Power)" },
    ],
    directorApproval: false,
    active: true,
  },
];

const aarav: Actor = { id: "usr-101", name: "Aarav Naik", role: "applicant" };
const shilpa: Actor = { id: "usr-102", name: "Shilpa Kamat", role: "applicant" };
const officer: Actor = { id: "usr-201", name: "Ramakant Desai", role: "officer" };
const director: Actor = { id: "usr-301", name: "Director DNRE", role: "admin" };

type SeedStep = [daysAgo: number, itemId: string, action: ClearanceAction, note?: string];

/** Dates are relative to today, so the ageing in a demo stays realistic. */
export function seedState(now = Date.now()): ClearanceState {
  const at = (daysAgo: number) => new Date(now - daysAgo * DAY);

  const build = (
    seq: number,
    applicant: Actor,
    project: Project,
    typeIds: string[],
    submitted: number,
    steps: SeedStep[]
  ) => {
    const types = typeIds.map((id) => seedTypes.find((t) => t.id === id)!);
    const documents = Object.fromEntries(types.flatMap((t) => t.documents).map((d) => [d, `${d}.pdf`]));
    const contact = applicant === aarav ? "aarav.naik@example.com" : "shilpa.kamat@example.com";
    return steps.reduce(
      (req, [daysAgo, itemId, action, note]) => {
        const { type } = req.items.find((i) => i.id === itemId)!;
        const actor = action === "clear" && type.directorApproval ? director : officer;
        return applyAction(req, itemId, action, actor, note, at(daysAgo));
      },
      createRequest({ types, project, documents, contact, applicantName: applicant.name }, seq, applicant, at(submitted))
    );
  };

  return {
    types: seedTypes,
    configLog: [],
    requests: [
      build(
        43,
        shilpa,
        { name: "Public EV charging station", capacity: "4 x 22 kW", location: "Patto, Panaji", taluka: "Tiswadi", consumerNo: "" },
        ["CT-05"],
        2,
        []
      ),
      build(
        42,
        aarav,
        { name: "Family biogas plant", capacity: "4 cubic metres", location: "Quepem", taluka: "Quepem", consumerNo: "" },
        ["CT-04"],
        5,
        [
          [4, "1", "start"],
          [3, "1", "object", "The site photograph is not clear. Upload a new photograph that shows the full site."],
        ]
      ),
      build(
        41,
        aarav,
        { name: "Rooftop solar system", capacity: "5 kW", location: "Alto-Porvorim", taluka: "Bardez", consumerNo: "60012345" },
        ["CT-01", "CT-02"],
        8,
        [
          [7, "1", "start"],
          [6, "1", "refer"],
          [5, "2", "start"],
          [5, "2", "observe", "Inverter certificate matches the approved list."],
        ]
      ),
      build(
        40,
        shilpa,
        { name: "Rooftop solar system", capacity: "10 kW", location: "Margao", taluka: "Salcete", consumerNo: "60078901" },
        ["CT-02"],
        12,
        [
          [11, "1", "start"],
          [10, "1", "refer"],
          [6, "1", "concur"],
          [5, "1", "recommend"],
        ]
      ),
      build(
        38,
        shilpa,
        { name: "Ground-mounted solar plant", capacity: "100 kW", location: "Shiroda, Ponda", taluka: "Ponda", consumerNo: "" },
        ["CT-03"],
        36,
        [
          [34, "1", "start"],
          [33, "1", "refer"],
          [24, "1", "concur"],
          [23, "1", "refer"],
          [12, "1", "remind"],
        ]
      ),
      build(
        36,
        aarav,
        { name: "Rooftop solar system", capacity: "3 kW", location: "Mapusa", taluka: "Bardez", consumerNo: "60034567" },
        ["CT-01", "CT-02"],
        40,
        [
          [38, "1", "start"],
          [38, "2", "start"],
          [37, "1", "refer"],
          [36, "2", "refer"],
          [33, "1", "concur"],
          [32, "1", "clear"],
          [31, "2", "concur"],
          [30, "2", "recommend"],
          [28, "2", "clear"],
        ]
      ),
    ],
  };
}
