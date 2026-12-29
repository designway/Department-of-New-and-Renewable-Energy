"use client";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, FileText, Printer, ShieldCheck } from "lucide-react";
import { ApplicationFacts } from "@/components/application-facts";
import { ClearanceLoading } from "@/components/clearance-status";
import { DocActions } from "@/components/doc-actions";
import { NotAvailable } from "@/components/not-available";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UploadButton } from "@/components/upload-button";
import { WorkflowList } from "@/components/workflow-list";
import { canDecide, canReplace, currentStep, decide, replaceDocument, type Decision } from "@/lib/application";
import { useReady } from "@/lib/browser-store";
import { sanctionOrder } from "@/lib/documents";
import type { Application, User } from "@/lib/mock-data";
import { updateApplications, useApplications } from "@/lib/stores";

export function ApplicationDetail({ id, user }: { id: string; user: User }) {
  const ready = useReady();
  const app = useApplications().find((a) => a.id === id);
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  if (!app || (user.role === "applicant" && app.applicantId !== user.id)) {
    return ready ? <NotAvailable what="Application" back="/portal/applications" /> : <ClearanceLoading />;
  }

  const completed = app.workflow.filter((w) => w.status === "approved").length;
  const progress = Math.round((completed / app.workflow.length) * 100);
  const step = currentStep(app);
  const question = canReplace(app, user.role) && app.status === "Under Verification" ? step?.remarks : undefined;

  const change = (action: (a: Application) => Application) => {
    try {
      updateApplications((all) => all.map((a) => (a.id === id ? action(a) : a)));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const decideAs = (decision: Decision) =>
    change((a) => decide(a, decision, { remarks, verified: a.documents.map((d) => d.name) }, user));

  return (
    <>
      <div className="mb-6">
        <div className="text-xs text-muted-foreground mb-2 print:hidden">
          <Link href="/portal/applications" className="hover:underline">Applications</Link> / {app.id}
        </div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs text-muted-foreground">{app.id}</span>
              <StatusBadge status={app.status} />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">{app.schemeName}</h1>
          </div>
          <Button variant="outline" size="sm" className="print:hidden" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print
          </Button>
        </div>
      </div>

      {question && (
        <div className="mb-6 flex gap-3 rounded-md border border-saffron/40 bg-saffron/5 p-4 text-sm">
          <AlertTriangle className="h-4 w-4 mt-0.5 text-saffron shrink-0" />
          <div>
            <div className="font-medium">DNRE needs a clarification</div>
            <div className="mt-0.5">{question}</div>
            <div className="mt-1 text-muted-foreground">If a document is not correct, replace it below.</div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <Card>
            <CardHeader><CardTitle className="text-base">Application details</CardTitle></CardHeader>
            <CardContent><ApplicationFacts application={app} /></CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Documents</CardTitle>
              <CardDescription>
                From the applicant: {app.documents.filter((d) => d.verified).length} of {app.documents.length} verified
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {app.documents.map((d) => (
                  <li key={d.name} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-md border">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                      <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-sm font-medium break-words min-w-0">{d.name}</span>
                      {d.verified ? (
                        <Badge variant="success" className="text-[10px]"><ShieldCheck className="h-3 w-3 mr-1" /> Verified</Badge>
                      ) : (
                        <Badge variant="warning" className="text-[10px]">Pending verification</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1 print:hidden">
                      <DocActions name={d.name} file={d.file} about={[["Applicant", app.applicantName], ["Application", app.id]]} />
                      {!d.verified && canReplace(app, user.role) && (
                        <UploadButton name={d.name} hasFile onUpload={(path) => change((a) => replaceDocument(a, d.name, path, user))} />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {canDecide(app, user.role) && user.role === "admin" && (
            <Card className="print:hidden">
              <CardHeader>
                <CardTitle className="text-base">Decision of the Director</CardTitle>
                <CardDescription>The officers recommend this application. An approval makes the sanction order.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label htmlFor="remarks">Remarks</Label>
                  <Textarea id="remarks" rows={3} className="mt-1.5" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                </div>
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => decideAs("approve")}>Issue sanction order</Button>
                  <Button variant="destructive" onClick={() => decideAs("reject")}>Reject</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <aside className="space-y-6 min-w-0">
          {app.sanctionNo && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Sanction order</CardTitle>
                <CardDescription className="font-mono text-xs">{app.sanctionNo}</CardDescription>
              </CardHeader>
              <CardContent><DocActions name={`Sanction order ${app.sanctionNo}`} pdf={sanctionOrder(app)} /></CardContent>
            </Card>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Workflow progress</CardTitle>
              <CardDescription>{progress}% complete</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-2 bg-muted rounded-full overflow-hidden mb-6">
                <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
              </div>
              <WorkflowList steps={app.workflow} />
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
