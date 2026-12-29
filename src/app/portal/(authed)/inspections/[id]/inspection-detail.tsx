"use client";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, ImageIcon, MapPin, MapPinOff } from "lucide-react";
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
import { applyInspection, dateInGoa, inspectorsFor, rating, type FieldWork, type Inspection, type InspectionAction, type Photo } from "@/lib/field-work";
import type { User } from "@/lib/mock-data";
import { updateFieldWork, useFieldWork } from "@/lib/stores";
import { formatDate, formatDateTime } from "@/lib/utils";
import { InspectionBadge } from "../inspection-list";
import { ReportForm } from "./report-form";

export function InspectionDetail({ id, user }: { id: string; user: User }) {
  const state = useFieldWork();
  const [error, setError] = useState("");
  if (!state) return <ClearanceLoading />;

  const x = state.inspections.find((i) => i.id === id);
  const firmOf = (firmId?: string) => state.installers.find((i) => i.id === firmId);
  const staff = user.role !== "installer";
  if (!x || (!staff && firmOf(x.inspectorId)?.userId !== user.id)) return <NotAvailable what="Inspection" back="/portal/inspections" />;

  const run = (action: InspectionAction) => {
    try {
      updateFieldWork((s) => applyInspection(s, x.id, action, user));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <div className="mb-6">
        <div className="text-xs text-muted-foreground mb-2">
          <Link href="/portal/inspections" className="hover:underline">Inspections</Link> / {x.id}
        </div>
        <InspectionBadge inspection={x} />
        <h1 className="text-2xl font-semibold tracking-tight mt-2">{x.scheme}</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {x.note && (
            <div className="flex gap-3 rounded-md border border-saffron/40 bg-saffron/5 p-4 text-sm">
              <AlertTriangle className="h-4 w-4 mt-0.5 text-saffron shrink-0" />
              <div><strong>DNRE sent the report back.</strong> {x.note}</div>
            </div>
          )}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {staff && ["To assign", "Assigned"].includes(x.status) && <AssignForm key={x.status} state={state} inspection={x} onAssign={run} />}
          {!staff && x.status === "Assigned" && <ReportForm inspection={x} onSend={(report) => run({ type: "report", report })} />}
          {x.report && (staff || x.status !== "Assigned") && <ReportView inspection={x} />}
          {staff && x.status === "Report sent" && <DecisionForm onDecide={run} />}
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Site</CardTitle></CardHeader>
            <CardContent>
              <dl className="space-y-3 text-sm">
                {[
                  ["Applicant", x.applicant],
                  ["Location", x.location],
                  ["Capacity in the application", x.capacity],
                  ["Application", x.applicationId],
                  ["Installed by", firmOf(x.installerId)?.name ?? "Not known"],
                  ["Inspector", firmOf(x.inspectorId)?.name ?? "Not assigned"],
                  ["Report due", x.dueOn ? formatDate(x.dueOn) : "Not set"],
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
            <CardHeader><CardTitle className="text-base">History</CardTitle></CardHeader>
            <CardContent><AuditList entries={x.log} /></CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}

function AssignForm({ state, inspection: x, onAssign }: { state: FieldWork; inspection: Inspection; onAssign: (a: InspectionAction) => void }) {
  const firms = inspectorsFor(state, x);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{x.inspectorId ? "Change the inspector" : "Assign an inspector"}</CardTitle>
        <CardDescription>
          The list shows empanelled firms with documents in force. The firm that installed the system cannot inspect it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {firms.length === 0 ? (
          <p className="text-sm text-destructive">No firm can inspect this work at this time.</p>
        ) : (
          <form
            className="grid sm:grid-cols-[1fr,auto,auto] gap-4 sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              onAssign({ type: "assign", inspectorId: String(data.get("inspector")), dueOn: String(data.get("dueOn")) });
            }}
          >
            <div>
              <Label htmlFor="inspector">Inspector</Label>
              <select
                id="inspector"
                name="inspector"
                defaultValue={x.inspectorId}
                className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {firms.map((f) => <option key={f.id} value={f.id}>{f.name}, {f.area} (rating {rating(f) ?? "none"})</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="dueOn">Report due on</Label>
              <Input id="dueOn" name="dueOn" type="date" required min={dateInGoa(Date.now())} defaultValue={x.dueOn} className="mt-1.5" />
            </div>
            <Button type="submit">Assign</Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

function DecisionForm({ onDecide }: { onDecide: (a: InspectionAction) => void }) {
  const [note, setNote] = useState("");
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Decision</CardTitle>
        <CardDescription>The score becomes part of the installer&apos;s rating when you accept the report.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="note">Remarks (necessary if you send the report back)</Label>
          <Textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1.5" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" className="bg-emerald hover:bg-emerald/90 text-white" onClick={() => onDecide({ type: "accept" })}>Accept report</Button>
          <Button type="button" variant="outline" onClick={() => onDecide({ type: "return", note })}>Send back to inspector</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ReportView({ inspection: { report: r, status } }: { inspection: Inspection }) {
  if (!r) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{status === "Assigned" ? "Report that DNRE sent back" : "Inspection report"}</CardTitle>
        <CardDescription>Visit on {formatDate(r.visitedOn)}. Quality score: {r.score} of 5. Capacity on site: {r.capacity}.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5 text-sm">
        <ul className="divide-y rounded-md border">
          {Object.entries(r.checks).map(([c, answer]) => (
            <li key={c} className="flex items-center justify-between gap-4 p-3">
              {c}
              <Badge variant={answer === "Yes" ? "success" : answer === "No" ? "destructive" : "muted"} className="shrink-0">{answer}</Badge>
            </li>
          ))}
        </ul>
        {r.remarks && <p><strong>Remarks:</strong> {r.remarks}</p>}
        <ul className="grid sm:grid-cols-2 gap-4">
          {r.photos.map((p, i) => <li key={i}><PhotoCard photo={p} /></li>)}
        </ul>
      </CardContent>
    </Card>
  );
}

export function PhotoCard({ photo: p }: { photo: Photo }) {
  return (
    <figure className="rounded-md border overflow-hidden">
      {p.src ? (
        <img src={p.src} alt={`Site photograph ${p.name}`} className="w-full aspect-[4/3] object-cover bg-muted" />
      ) : (
        <div className="w-full aspect-[4/3] bg-muted text-muted-foreground flex items-center justify-center"><ImageIcon className="h-8 w-8" /></div>
      )}
      <figcaption className="p-3 text-xs text-muted-foreground space-y-1">
        <div className="break-words">{p.name}</div>
        <div>Photo time: {formatDateTime(p.takenAt)}</div>
        {p.lat !== undefined && p.lng !== undefined ? (
          <div className="flex items-center gap-1 text-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" /> {p.lat.toFixed(5)}, {p.lng.toFixed(5)} (within {Math.round(p.accuracy ?? 0)} m)
          </div>
        ) : (
          <div className="flex items-center gap-1 text-destructive"><MapPinOff className="h-3.5 w-3.5 shrink-0" /> No location</div>
        )}
        <DocActions name={p.name} url={p.src} about={[["Photo time", formatDateTime(p.takenAt)]]} className="pt-1 text-foreground" />
      </figcaption>
    </figure>
  );
}
