"use client";
import { useState } from "react";
import { Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ClearanceLoading } from "@/components/clearance-status";
import type { Authority, ClearanceType } from "@/lib/clearance";
import { resetDemoData } from "@/lib/browser-store";
import { updateClearances, useClearances } from "@/lib/stores";
import { formatCurrency, formatDate } from "@/lib/utils";

const blankType: ClearanceType = {
  id: "",
  name: "",
  description: "",
  section: "",
  fee: 0,
  slaDays: 15,
  documents: [],
  authorities: [],
  directorApproval: false,
  active: true,
};

export function ClearanceTypeMaster({ admin }: { admin: string }) {
  const state = useClearances();
  const [editing, setEditing] = useState<ClearanceType | null>(null);

  if (!state) return <ClearanceLoading />;

  const save = (type: ClearanceType) => {
    updateClearances((s) => {
      const isNew = !type.id;
      const id = type.id || `CT-${String(Math.max(0, ...s.types.map((t) => Number(t.id.slice(3)))) + 1).padStart(2, "0")}`;
      const saved = { ...type, id };
      return {
        ...s,
        types: isNew ? [...s.types, saved] : s.types.map((t) => (t.id === id ? saved : t)),
        configLog: [
          { at: new Date().toISOString(), actor: admin, action: `${isNew ? "Added" : "Changed"} ${id}: ${type.name}` },
          ...s.configLog,
        ],
      };
    });
    setEditing(null);
  };

  return (
    <>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clearance types</h1>
          <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
            Set the documents, fee, time limit and route for each clearance. Changes apply to new requests only.
          </p>
        </div>
        <Button onClick={() => setEditing(blankType)}>
          <Plus className="h-4 w-4" /> Add clearance type
        </Button>
      </div>

      <Card className="mb-6">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Clearance</TableHead>
                <TableHead>Route</TableHead>
                <TableHead className="text-right">Time limit</TableHead>
                <TableHead className="text-right">Fee</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.types.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="min-w-[220px]">
                    <div className="font-medium">{t.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {t.id} • {t.documents.length} documents
                    </div>
                  </TableCell>
                  <TableCell className="min-w-[260px]">
                    <ol className="text-xs space-y-0.5">
                      <li>{t.section}</li>
                      {t.authorities.map((a) => (
                        <li key={a.name}>→ {a.name} ({a.mode}, {a.followUpDays} days)</li>
                      ))}
                      {t.directorApproval && <li>→ Director, DNRE</li>}
                    </ol>
                  </TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{t.slaDays} days</TableCell>
                  <TableCell className="text-right tabular-nums">{t.fee ? formatCurrency(t.fee) : "No fee"}</TableCell>
                  <TableCell>
                    <Badge variant={t.active ? "success" : "muted"}>{t.active ? "Active" : "Inactive"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(t)}>
                      <Pencil className="h-4 w-4" /> Edit<span className="sr-only"> {t.name}</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Configuration log</CardTitle>
            <CardDescription>Each change to a clearance type.</CardDescription>
          </CardHeader>
          <CardContent>
            {state.configLog.length === 0 ? (
              <p className="text-sm text-muted-foreground">No changes yet.</p>
            ) : (
              <ol className="space-y-3 text-sm">
                {state.configLog.map((e, i) => (
                  <li key={i}>
                    <div className="font-medium">{e.action}</div>
                    <div className="text-xs text-muted-foreground">{e.actor} • {formatDate(e.at)}</div>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Demo data</CardTitle>
            <CardDescription>
              This prototype keeps clearances, inspections, installers and grievances in this browser only. Reset them before a new demonstration.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (window.confirm("Reset all data in this browser to the sample data? This also deletes the drafts and the uploaded files.")) resetDemoData();
              }}
            >
              <RotateCcw className="h-4 w-4" /> Reset sample data
            </Button>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {editing && <TypeForm type={editing} onSave={save} onCancel={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function TypeForm({
  type,
  onSave,
  onCancel,
}: {
  type: ClearanceType;
  onSave: (t: ClearanceType) => void;
  onCancel: () => void;
}) {
  const [authorities, setAuthorities] = useState(type.authorities);
  const [error, setError] = useState("");
  const setAuthority = (i: number, change: Partial<Authority>) =>
    setAuthorities((p) => p.map((a, n) => (n === i ? { ...a, ...change } : a)));

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key)).trim();
    const documents = [...new Set(text("documents").split("\n").map((d) => d.trim()).filter(Boolean))];
    const route = authorities.map((a) => ({ ...a, name: a.name.trim(), escalateTo: a.escalateTo.trim() }));
    if (!text("name") || !text("section") || documents.length === 0) {
      return setError("Enter a name, a DNRE section and at least one document.");
    }
    // The workflow identifies an authority by its name.
    if (route.some((a) => !a.name) || new Set(route.map((a) => a.name)).size !== route.length) {
      return setError("Give each authority a different name.");
    }
    onSave({
      id: type.id,
      name: text("name"),
      description: text("description"),
      section: text("section"),
      fee: Number(data.get("fee")),
      slaDays: Number(data.get("slaDays")),
      documents,
      authorities: route,
      directorApproval: data.has("directorApproval"),
      active: data.has("active"),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <DialogHeader>
        <DialogTitle>{type.id ? `Edit ${type.id}` : "Add clearance type"}</DialogTitle>
        <DialogDescription>Applicants see active types on the website and in the application wizard.</DialogDescription>
      </DialogHeader>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Label htmlFor="ct-name">Name</Label>
          <Input id="ct-name" name="name" required defaultValue={type.name} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="ct-description">Description</Label>
          <Textarea id="ct-description" name="description" rows={2} required defaultValue={type.description} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="ct-section">DNRE section</Label>
          <Input id="ct-section" name="section" required defaultValue={type.section} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="ct-sla">Time limit (days)</Label>
          <Input id="ct-sla" name="slaDays" type="number" min={1} required defaultValue={type.slaDays} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="ct-fee">Fee (₹)</Label>
          <Input id="ct-fee" name="fee" type="number" min={0} required defaultValue={type.fee} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="ct-documents">Documents required (one on each line)</Label>
          <Textarea id="ct-documents" name="documents" rows={4} required defaultValue={type.documents.join("\n")} className="mt-1.5" />
        </div>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Other authorities, in order</legend>
        {authorities.length === 0 && (
          <p className="text-sm text-muted-foreground">None. DNRE decides this clearance internally.</p>
        )}
        {authorities.map((a, i) => (
          <div key={i} className="rounded-md border p-3 grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2 flex items-end gap-2">
              <div className="flex-1">
                <Label htmlFor={`auth-name-${i}`}>Authority {i + 1}</Label>
                <Input id={`auth-name-${i}`} required value={a.name} onChange={(e) => setAuthority(i, { name: e.target.value })} className="mt-1.5" />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove authority ${i + 1}`}
                onClick={() => setAuthorities((p) => p.filter((_, n) => n !== i))}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div>
              <Label htmlFor={`auth-mode-${i}`}>Send reference by</Label>
              <select
                id={`auth-mode-${i}`}
                value={a.mode}
                onChange={(e) => setAuthority(i, { mode: e.target.value as Authority["mode"] })}
                className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="API">API connection</option>
                <option value="Email">Email and letter</option>
              </select>
            </div>
            <div>
              <Label htmlFor={`auth-days-${i}`}>Reply due (days)</Label>
              <Input
                id={`auth-days-${i}`}
                type="number"
                min={1}
                required
                value={a.followUpDays || ""}
                onChange={(e) => setAuthority(i, { followUpDays: Number(e.target.value) })}
                className="mt-1.5"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor={`auth-escalate-${i}`}>Escalate to</Label>
              <Input id={`auth-escalate-${i}`} required value={a.escalateTo} onChange={(e) => setAuthority(i, { escalateTo: e.target.value })} className="mt-1.5" />
            </div>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setAuthorities((p) => [...p, { name: "", mode: "Email", followUpDays: 7, escalateTo: "" }])}
        >
          <Plus className="h-4 w-4" /> Add authority
        </Button>
      </fieldset>

      <div className="space-y-2.5 text-sm">
        <label className="flex items-center gap-2.5">
          <input type="checkbox" name="directorApproval" defaultChecked={type.directorApproval} className="h-4 w-4 accent-primary" />
          The Director must give the final approval
        </label>
        <label className="flex items-center gap-2.5">
          <input type="checkbox" name="active" defaultChecked={type.active} className="h-4 w-4 accent-primary" />
          Active: applicants can apply for this clearance
        </label>
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <DialogFooter className="gap-2 sm:gap-0">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save clearance type</Button>
      </DialogFooter>
    </form>
  );
}
