// Subsidy applications: submission and the decision at each stage.
import type { Application, ApplicationStatus, Role, Scheme, WorkflowStep } from "./mock-data";

type Actor = { id: string; name: string; role: Role };
export type ApplicationInput = {
  amount: number;
  location: string;
  taluka: string;
  capacity: string;
  details: Record<string, string>;
  /** Name of the document and path of the file. */
  files: Record<string, string>;
};

const stages = [
  ["Document Verification", "Verification officer"],
  ["Site Inspection", "Field officer"],
  ["Scrutiny", "Scrutiny officer"],
  ["Sanction", "Director DNRE"],
  ["Disbursement", "PFMS"],
] as const;

export function createApplication(all: Application[], scheme: Scheme, input: ApplicationInput, user: Actor, now = new Date()): Application {
  const missing = scheme.documentsRequired.filter((d) => !input.files[d]);
  if (missing.length) throw new Error(`Upload these documents: ${missing.join(", ")}.`);
  if (!(input.amount > 0) || (scheme.maxSubsidy > 0 && input.amount > scheme.maxSubsidy)) throw new Error("The amount is more than the scheme permits.");
  const year = now.getFullYear();
  const last = Math.max(0, ...all.filter((a) => a.id.startsWith(`APP-${year}-`)).map((a) => Number(a.id.slice(9))));
  return {
    id: `APP-${year}-${String(last + 1).padStart(4, "0")}`,
    schemeId: scheme.id,
    schemeName: scheme.name,
    applicantId: user.id,
    applicantName: user.name,
    submittedOn: now.toISOString(),
    status: "Submitted",
    amount: input.amount,
    location: input.location,
    taluka: input.taluka,
    capacity: input.capacity,
    details: input.details,
    documents: scheme.documentsRequired.map((name) => ({ name, verified: false, file: input.files[name] })),
    workflow: [
      { stage: "Submitted", actor: user.name, status: "approved", date: now.toISOString() },
      ...stages.map(([stage, actor]): WorkflowStep => ({ stage, actor, status: "pending" })),
    ],
  };
}

/** The first stage that is not complete. Nothing when the application is rejected or paid. */
export const currentStep = (a: Application) =>
  a.status === "Rejected" ? undefined : a.workflow.find((w) => w.status === "pending" || w.status === "in_progress");

/** An officer decides the first three stages and the Director decides the sanction. PFMS makes the payment. */
export const canDecide = (a: Application, role: Role) => {
  const stage = currentStep(a)?.stage;
  return role === "officer" ? ["Document Verification", "Site Inspection", "Scrutiny"].includes(stage ?? "") : role === "admin" && stage === "Sanction";
};

/** The applicant can replace a document until an officer accepts it. */
export const canReplace = (a: Application, role: Role) => role === "applicant" && currentStep(a)?.stage === "Document Verification";

export type Decision = "approve" | "reject" | "clarify" | "save";

export function decide(
  a: Application,
  decision: Decision,
  { remarks, verified }: { remarks: string; verified: string[] },
  actor: Actor,
  now = new Date()
): Application {
  const step = currentStep(a);
  if (!step || !canDecide(a, actor.role)) throw new Error("You cannot decide this application at this stage.");
  const note = remarks.trim();
  const documents = a.documents.map((d) => ({ ...d, verified: verified.includes(d.name) }));
  if (decision === "save") return { ...a, documents, officerNote: note };
  if (decision !== "approve" && !note) throw new Error("Write remarks to explain this decision.");
  if (decision === "approve" && documents.some((d) => !d.verified)) throw new Error("Verify all documents first.");

  const workflow = a.workflow.map((w, i): WorkflowStep => {
    if (w === step) {
      return {
        ...w,
        actor: actor.name,
        date: now.toISOString(),
        remarks: note || undefined,
        status: decision === "approve" ? "approved" : decision === "reject" ? "rejected" : "in_progress",
      };
    }
    return decision === "approve" && a.workflow[i - 1] === step ? { ...w, status: "in_progress" } : w;
  });
  const after: Record<string, ApplicationStatus> = { "Document Verification": "Scrutiny", "Site Inspection": "Scrutiny", Scrutiny: "Approved", Sanction: "Sanctioned" };
  return {
    ...a,
    documents,
    workflow,
    officerNote: undefined,
    status: decision === "reject" ? "Rejected" : decision === "clarify" ? (step.stage === "Document Verification" ? "Under Verification" : a.status) : after[step.stage],
    sanctionNo: decision === "approve" && step.stage === "Sanction" ? `DNRE/${a.id.slice(4).replace("-", "/")}` : a.sanctionNo,
  };
}

export function replaceDocument(a: Application, name: string, file: string, actor: Actor): Application {
  if (!canReplace(a, actor.role) || a.applicantId !== actor.id || a.documents.find((d) => d.name === name)?.verified !== false) {
    throw new Error("You cannot replace this document now.");
  }
  return { ...a, documents: a.documents.map((d) => (d.name === name ? { ...d, file } : d)) };
}
