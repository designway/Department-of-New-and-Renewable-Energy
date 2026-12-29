"use client";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, FileText } from "lucide-react";
import { AuditList } from "@/components/audit-list";
import { DocActions } from "@/components/doc-actions";
import { ClearanceLoading } from "@/components/clearance-status";
import { NotAvailable } from "@/components/not-available";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { applyInstaller, dateInGoa, docState, type InstallerAction, type InstallerDoc } from "@/lib/field-work";
import type { User } from "@/lib/mock-data";
import { ACCEPT, fileName, saveFile } from "@/lib/files";
import { updateFieldWork, useFieldWork } from "@/lib/stores";
import { formatDate } from "@/lib/utils";
import { InstallerBadge, Rating } from "./installer-list";
import { ProfileForm } from "./profile-form";

/** The same page for the firm (its own profile) and for DNRE (any firm, with the decisions). */
export function InstallerProfile({ id, user }: { id?: string; user: User }) {
  const state = useFieldWork();
  const [message, setMessage] = useState<{ text: string; error?: boolean }>({ text: "" });
  const [note, setNote] = useState("");
  if (!state) return <ClearanceLoading />;

  const staff = user.role !== "installer";
  const firm = state.installers.find((i) => (id ? i.id === id : i.userId === user.id));
  if (!firm || (!staff && firm.userId !== user.id)) return <NotAvailable what="Firm" back="/portal/installers" />;

  const run = (action: InstallerAction, done: string) => {
    try {
      updateFieldWork((s) => applyInstaller(s, firm.id, action, user));
      setMessage({ text: done });
      setNote("");
    } catch (e) {
      setMessage({ text: (e as Error).message, error: true });
    }
  };
  const alerts = firm.documents.filter((d) => docState(d) !== "Valid" && !d.renewal);

  return (
    <>
      <div className="mb-6">
        {staff && (
          <div className="text-xs text-muted-foreground mb-2">
            <Link href="/portal/installers" className="hover:underline">Installers</Link> / {firm.id}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{firm.name}</h1>
          <InstallerBadge status={firm.status} />
          <Rating installer={firm} />
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="mb-6 flex gap-3 rounded-md border border-saffron/40 bg-saffron/5 p-4 text-sm">
          <AlertTriangle className="h-4 w-4 mt-0.5 text-saffron shrink-0" />
          <ul className="space-y-1">
            {alerts.map((d) => (
              <li key={d.name}>
                <strong>{d.name}:</strong> {docState(d).toLowerCase()}{d.expiresOn && `, ${formatDate(d.expiresOn)}`}. Send a new copy.
              </li>
            ))}
          </ul>
        </div>
      )}
      <p role="status" className={`text-sm ${message.error ? "text-destructive" : "text-emerald"} ${message.text ? "mb-4" : ""}`}>{message.text}</p>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Documents</CardTitle>
              <CardDescription>The old copy stays in force until DNRE accepts the new copy.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {firm.documents.map((d) => <DocumentRow key={d.name + d.expiresOn + d.renewal?.file} doc={d} firmName={firm.name} staff={staff} onRun={run} />)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Profile</CardTitle></CardHeader>
            <CardContent>
              <ProfileForm key={firm.id} profile={firm} submitLabel="Save profile" onSave={(profile) => run({ type: "profile", profile }, "Profile saved.")} />
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          {staff && (
            <Card>
              <CardHeader><CardTitle className="text-base">Empanelment</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {firm.status === "Empanelled" ? (
                  <>
                    <Label htmlFor="reason">Reason for the suspension</Label>
                    <Textarea id="reason" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
                    <Button type="button" variant="destructive" size="sm" onClick={() => run({ type: "status", status: "Suspended", note }, "Empanelment suspended.")}>
                      Suspend firm
                    </Button>
                  </>
                ) : (
                  <Button type="button" size="sm" onClick={() => run({ type: "status", status: "Empanelled" }, "Firm empanelled.")}>
                    Empanel firm
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader><CardTitle className="text-base">History</CardTitle></CardHeader>
            <CardContent><AuditList entries={firm.log} /></CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}

function DocumentRow({ doc, firmName, staff, onRun }: { doc: InstallerDoc; firmName: string; staff: boolean; onRun: (a: InstallerAction, done: string) => void }) {
  const state = docState(doc);
  const [error, setError] = useState("");
  const key = doc.name.replaceAll(" ", "-");
  return (
    <div className="rounded-md border p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex gap-2.5 min-w-0">
          <FileText className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
          <div>
            <div className="font-medium">{doc.name}</div>
            <div className="text-xs text-muted-foreground break-words">{doc.expiresOn ? `${fileName(doc.file)}, valid until ${formatDate(doc.expiresOn)}` : "Not received"}</div>
            {doc.expiresOn && <DocActions name={doc.name} file={doc.file} about={[["Firm", firmName], ["Valid until", formatDate(doc.expiresOn)]]} className="mt-1.5" />}
          </div>
        </div>
        <Badge variant={state === "Valid" ? "success" : state === "Expires soon" ? "warning" : "destructive"}>{state}</Badge>
      </div>
      {doc.renewal ? (
        <div className="mt-3 rounded bg-muted/50 p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="break-words">New copy: {fileName(doc.renewal.file)}, valid until {formatDate(doc.renewal.expiresOn)}</div>
            <DocActions name={`${doc.name}, new copy`} file={doc.renewal.file} className="mt-1.5" />
          </div>
          {staff ? (
            <Button type="button" size="sm" onClick={() => onRun({ type: "accept-renewal", doc: doc.name }, `${doc.name} accepted.`)}>
              Accept<span className="sr-only"> {doc.name}</span>
            </Button>
          ) : (
            <Badge variant="outline">DNRE checks this copy</Badge>
          )}
        </div>
      ) : (
        <details className="mt-3">
          <summary className="cursor-pointer text-primary font-medium">Send a new copy<span className="sr-only"> of {doc.name}</span></summary>
          <form
            className="mt-3 grid sm:grid-cols-[1fr,auto,auto] gap-3 sm:items-end"
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              try {
                const file = await saveFile(data.get("file") as File);
                setError("");
                onRun({ type: "renew", doc: doc.name, file, expiresOn: String(data.get("expiresOn")) }, "New copy sent.");
              } catch (problem) {
                setError((problem as Error).message);
              }
            }}
          >
            <div>
              <Label htmlFor={`file-${key}`}>File (PDF, JPG or PNG)</Label>
              <Input id={`file-${key}`} name="file" type="file" required accept={ACCEPT} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor={`exp-${key}`}>Valid until</Label>
              <Input id={`exp-${key}`} name="expiresOn" type="date" required min={dateInGoa(Date.now() + 24 * 60 * 60 * 1000)} className="mt-1.5" />
            </div>
            <Button type="submit" variant="outline">Send</Button>
            {error && <p role="alert" className="sm:col-span-3 text-destructive">{error}</p>}
          </form>
        </details>
      )}
    </div>
  );
}
