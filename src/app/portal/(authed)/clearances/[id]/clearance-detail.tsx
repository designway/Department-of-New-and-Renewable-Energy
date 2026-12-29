"use client";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, FileCheck2, FileText, Mail, Plug } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AuditList } from "@/components/audit-list";
import { DocActions } from "@/components/doc-actions";
import { NotAvailable } from "@/components/not-available";
import { ClearanceBadge, ClearanceLoading, SlaTag } from "@/components/clearance-status";
import {
  allowedActions,
  applyAction,
  hasCertificate,
  isComplete,
  isFinal,
  needsNote,
  nextAuthority,
  openReferral,
  projectTitle,
  type ClearanceAction,
  type ClearanceItem,
  type ClearanceRequest,
  type Referral,
} from "@/lib/clearance";
import { referenceLetter } from "@/lib/documents";
import { ACCEPT, fileName, saveFile } from "@/lib/files";
import { updateClearances, useClearances } from "@/lib/stores";
import type { User } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

export function ClearanceDetail({ id, user }: { id: string; user: User }) {
  const state = useClearances();
  if (!state) return <ClearanceLoading />;

  const request = state.requests.find((r) => r.id === id);
  if (!request || (user.role === "applicant" && request.applicantId !== user.id)) return <RequestNotFound />;

  const decided = request.items.filter(isFinal).length;

  return (
    <>
      <div className="mb-6">
        <div className="text-xs text-muted-foreground mb-2">
          <Link href="/portal/clearances" className="hover:underline">Clearances</Link> / {request.id}
        </div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs text-muted-foreground">{request.id}</span>
              <Badge variant={isComplete(request) ? "success" : "muted"}>
                {isComplete(request) ? "Complete" : `${decided} of ${request.items.length} decided`}
              </Badge>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {projectTitle(request.project)}
            </h1>
          </div>
          {hasCertificate(request) && (
            <Button asChild size="sm">
              <Link href={`/portal/clearances/${request.id}/certificate`}>
                <FileCheck2 className="h-4 w-4" /> Clearance certificate
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {request.items.map((item) => (
            <ItemCard key={item.id} request={request} item={item} user={user} />
          ))}
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Applicant and project</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3 text-sm">
                {[
                  ["Applicant", request.applicantName],
                  ["Contact", request.contact],
                  ["Address", `${request.project.location}, ${request.project.taluka} taluka`],
                  ["Consumer number", request.project.consumerNo || "Not given"],
                  ["Submitted", formatDate(request.submittedOn)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs text-muted-foreground">{k}</dt>
                    <dd className="font-medium break-words">{v}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Documents</CardTitle>
              <CardDescription>Shared by all clearances in this request.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm">
                {Object.entries(request.documents).map(([doc, file]) => (
                  <li key={doc} className="flex gap-2.5">
                    <FileText className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <div className="font-medium">{doc}</div>
                      <div className="text-xs text-muted-foreground break-words">{fileName(file)}</div>
                      <DocActions name={doc} file={file} about={[["Applicant", request.applicantName], ["Request", request.id]]} className="mt-1.5" />
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Audit trail</CardTitle>
              <CardDescription>Newest first. Entries cannot be changed or removed.</CardDescription>
            </CardHeader>
            <CardContent>
              <AuditList entries={request.audit} />
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}

export const RequestNotFound = () => <NotAvailable what="Request" back="/portal/clearances" />;

function ItemCard({ request, item, user }: { request: ClearanceRequest; item: ClearanceItem; user: User }) {
  const withDirector = item.status === "Under Review" && item.recommended;
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{item.type.name}</CardTitle>
          <ClearanceBadge item={item} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span>DNRE {item.type.section}</span>
          <SlaTag request={request} item={item} />
          {withDirector && <span>Waiting for approval by the Director</span>}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {item.reason && (
          <div className="flex gap-3 rounded-md border border-saffron/40 bg-saffron/5 p-3 text-sm">
            <AlertTriangle className="h-4 w-4 mt-0.5 text-saffron shrink-0" />
            <div>
              <div className="font-medium">{item.status === "Rejected" ? "Reason for rejection" : "Objection from DNRE"}</div>
              <div className="mt-0.5">{item.reason}</div>
            </div>
          </div>
        )}
        {item.clearanceNo && (
          <p className="text-sm">
            Clearance number: <span className="font-mono font-medium">{item.clearanceNo}</span>
          </p>
        )}
        {item.referrals.length > 0 && (
          <ul className="space-y-2">
            {item.referrals.map((r) => (
              <ReferralRow key={r.ref} referral={r} request={request} item={item} staff={user.role !== "applicant"} />
            ))}
          </ul>
        )}
        <ActionPanel key={item.status} request={request} item={item} user={user} />
      </CardContent>
    </Card>
  );
}

function ReferralRow({
  referral: r,
  request,
  item,
  staff,
}: {
  referral: Referral;
  request: ClearanceRequest;
  item: ClearanceItem;
  staff: boolean;
}) {
  const late = !r.outcome && Date.now() > Date.parse(r.dueOn);
  return (
    <li className="rounded-md border p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-medium">
          {r.authority.mode === "API" ? <Plug className="h-4 w-4 text-muted-foreground" /> : <Mail className="h-4 w-4 text-muted-foreground" />}
          {r.authority.name}
        </span>
        <Badge variant={r.outcome === "Concurred" ? "success" : r.outcome || late ? "destructive" : "outline"}>
          {r.outcome ?? (late ? "Reply overdue" : "Reply pending")}
        </Badge>
      </div>
      <div className="text-xs text-muted-foreground mt-1.5">
        <span className="font-mono">{r.ref}</span> • Sent {formatDate(r.sentOn)} •{" "}
        {r.repliedOn ? `Replied ${formatDate(r.repliedOn)}` : `Reply due ${formatDate(r.dueOn)}`}
      </div>
      {staff && !r.outcome && (
        <div className="text-xs text-muted-foreground mt-1">If there is no reply, escalate to: {r.authority.escalateTo}</div>
      )}
      {staff && r.authority.mode === "Email" && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t pt-2">
          <span className="text-xs font-medium">Reference letter</span>
          <DocActions name={`Reference letter ${r.ref}`} pdf={referenceLetter(request, item, r)} />
        </div>
      )}
    </li>
  );
}

const buttonFor: Record<ClearanceAction, { label: string; variant?: ButtonProps["variant"]; className?: string }> = {
  start: { label: "Start review" },
  refer: { label: "Refer" },
  concur: { label: "Record concurrence", className: "bg-emerald hover:bg-emerald/90 text-white" },
  decline: { label: "Record refusal", variant: "destructive" },
  remind: { label: "Send reminder", variant: "outline" },
  recommend: { label: "Recommend approval" },
  clear: { label: "Grant clearance", className: "bg-emerald hover:bg-emerald/90 text-white" },
  object: { label: "Raise objection", variant: "outline" },
  reject: { label: "Reject", variant: "destructive" },
  observe: { label: "Save observation", variant: "ghost" },
  respond: { label: "Send response" },
};

function ActionPanel({ request, item, user }: { request: ClearanceRequest; item: ClearanceItem; user: User }) {
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const actions = allowedActions(item, user.role);
  if (actions.length === 0) return null;

  const noteId = `note-${item.id}`;
  const applicant = user.role === "applicant";
  const pending = openReferral(item);

  const run = async (action: ClearanceAction) => {
    const text = note.trim() && file ? `${note.trim()} (attached: ${file.name})` : note;
    try {
      const path = note.trim() && file ? await saveFile(file) : undefined;
      updateClearances((s) => ({
        ...s,
        requests: s.requests.map((r) => {
          if (r.id !== request.id) return r;
          const next = applyAction(r, item.id, action, user, text);
          // Each correction is a new document, so that the first file stays in the record.
          const n = Object.keys(r.documents).filter((d) => d.startsWith("Correction ")).length + 1;
          return path ? { ...next, documents: { ...next.documents, [`Correction ${n}: ${item.type.name}`]: path } } : next;
        }),
      }));
      setNote("");
      setError("");
    } catch (e) {
      setError((e as Error).message);
      if (needsNote(action)) document.getElementById(noteId)?.focus();
    }
  };

  return (
    <div className="border-t pt-4 space-y-3">
      {actions.some(needsNote) && (
        <div>
          <Label htmlFor={noteId}>{applicant ? "Your response" : "Remarks"}</Label>
          <Textarea
            id={noteId}
            rows={3}
            className="mt-1.5"
            value={note}
            aria-invalid={!!error}
            aria-describedby={error ? `${noteId}-error` : `${noteId}-help`}
            onChange={(e) => {
              setNote(e.target.value);
              setError("");
            }}
          />
          <p id={`${noteId}-help`} className="text-xs text-muted-foreground mt-1.5">
            {applicant
              ? "Explain how you corrected the problem."
              : pending
                ? "Necessary for a refusal or an observation."
                : "Necessary for an objection, a rejection or an observation."}
          </p>
          {error && <p id={`${noteId}-error`} role="alert" className="text-sm text-destructive mt-1.5">{error}</p>}
        </div>
      )}
      {applicant && (
        <div>
          <Label htmlFor={`file-${item.id}`}>
            Corrected document <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id={`file-${item.id}`}
            type="file"
            accept={ACCEPT}
            className="mt-1.5"
            onChange={(e) => setFile(e.target.files?.[0])}
          />
        </div>
      )}
      {!applicant && pending && (
        <p className="text-xs text-muted-foreground">
          {pending.authority.mode === "API"
            ? "In the live system this reply comes through the API. Use these buttons to simulate it."
            : "Record the reply when the department answers the reference letter."}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <Button key={a} type="button" size="sm" variant={buttonFor[a].variant} className={buttonFor[a].className} onClick={() => run(a)}>
            {a === "refer" ? `Refer to ${nextAuthority(item)?.name}` : buttonFor[a].label}
          </Button>
        ))}
      </div>
    </div>
  );
}
