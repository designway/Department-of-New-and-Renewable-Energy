"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { ApplicationFacts } from "@/components/application-facts";
import { ClearanceLoading } from "@/components/clearance-status";
import { DocActions } from "@/components/doc-actions";
import { NotAvailable } from "@/components/not-available";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WorkflowList } from "@/components/workflow-list";
import { canDecide, currentStep, decide, type Decision } from "@/lib/application";
import { useReady } from "@/lib/browser-store";
import { sanctionOrder } from "@/lib/documents";
import type { Application, User } from "@/lib/mock-data";
import { updateApplications, useApplications } from "@/lib/stores";
import { formatCurrency } from "@/lib/utils";

const approveLabel: Record<string, string> = {
  "Document Verification": "Accept the documents",
  "Site Inspection": "Accept the site inspection",
  Scrutiny: "Recommend approval",
};
const done: Record<Decision, string> = {
  approve: "Decision recorded. The application is now at the next stage.",
  reject: "Application rejected. The applicant sees your remarks.",
  clarify: "Request sent. The applicant sees your remarks and can replace a document.",
  save: "Saved. Only the officers see these remarks.",
};

export function ReviewDetail({ id, user }: { id: string; user: User }) {
  const ready = useReady();
  const app = useApplications().find((a) => a.id === id);
  // The remarks and the ticks start from the saved state, which the server does not know.
  if (!ready) return <ClearanceLoading />;
  return app ? <Review app={app} user={user} /> : <NotAvailable what="Application" back="/portal/review" />;
}

function Review({ app, user }: { app: Application; user: User }) {
  const [verified, setVerified] = useState(app.documents.filter((d) => d.verified).map((d) => d.name));
  const [remarks, setRemarks] = useState(app.officerNote ?? "");
  const [message, setMessage] = useState({ text: "", error: false });
  const stage = currentStep(app)?.stage;
  const open = canDecide(app, user.role);

  const run = (decision: Decision) => {
    try {
      updateApplications((all) => all.map((a) => (a.id === app.id ? decide(a, decision, { remarks, verified }, user) : a)));
      if (decision !== "save") setRemarks("");
      setMessage({ text: done[decision], error: false });
    } catch (e) {
      setMessage({ text: (e as Error).message, error: true });
      if (decision !== "approve") document.getElementById("remarks")?.focus();
    }
  };

  return (
    <>
      <div className="mb-6">
        <div className="text-xs text-muted-foreground mb-2">
          <Link href="/portal/review" className="hover:underline">Review queue</Link> / {app.id}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs text-muted-foreground">{app.id}</span>
              <StatusBadge status={app.status} />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">{app.schemeName}</h1>
          </div>
          <div className="sm:text-right">
            <div className="text-xs text-muted-foreground">Subsidy claimed</div>
            <div className="text-2xl font-semibold text-primary tabular-nums">{formatCurrency(app.amount)}</div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <Card>
            <CardHeader><CardTitle className="text-base">Applicant and installation</CardTitle></CardHeader>
            <CardContent><ApplicationFacts application={app} /></CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Document verification</CardTitle>
              <CardDescription>View each document. Then select it if it is correct.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {app.documents.map((d) => (
                  <li key={d.name} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-md border bg-muted/20">
                    <label className="flex items-center gap-3 min-w-0 flex-1 basis-44 text-sm font-medium">
                      <input
                        type="checkbox"
                        className="h-5 w-5 shrink-0 accent-primary"
                        disabled={!open}
                        checked={verified.includes(d.name)}
                        onChange={(e) => setVerified((v) => (e.target.checked ? [...v, d.name] : v.filter((n) => n !== d.name)))}
                      />
                      <span className="break-words min-w-0">{d.name}</span>
                    </label>
                    <DocActions name={d.name} file={d.file} about={[["Applicant", app.applicantName], ["Application", app.id]]} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Officer decision</CardTitle>
              <CardDescription>
                {open ? `Stage: ${stage}` : stage ? `This application waits for: ${stage}.` : "This application is closed."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {open && (
                <>
                  <div>
                    <Label htmlFor="remarks">Remarks</Label>
                    <Textarea
                      id="remarks"
                      rows={4}
                      className="mt-1.5"
                      aria-describedby="remarks-help"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                    <p id="remarks-help" className="text-xs text-muted-foreground mt-1.5">Necessary for a rejection or a clarification.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => run("approve")} className="bg-emerald hover:bg-emerald/90 text-white">
                      <CheckCircle2 className="h-4 w-4" /> {approveLabel[stage!]}
                    </Button>
                    <Button onClick={() => run("reject")} variant="destructive"><XCircle className="h-4 w-4" /> Reject</Button>
                    <Button onClick={() => run("clarify")} variant="outline">Request clarification</Button>
                    <Button onClick={() => run("save")} variant="ghost">Save and continue later</Button>
                  </div>
                </>
              )}
              {app.sanctionNo && <DocActions name={`Sanction order ${app.sanctionNo}`} pdf={sanctionOrder(app)} />}
              <p role="status" className={`text-sm ${message.error ? "text-destructive" : "text-emerald"}`}>{message.text}</p>
            </CardContent>
          </Card>
        </div>

        <aside className="min-w-0">
          <Card>
            <CardHeader><CardTitle className="text-base">Workflow</CardTitle></CardHeader>
            <CardContent><WorkflowList steps={app.workflow} /></CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
