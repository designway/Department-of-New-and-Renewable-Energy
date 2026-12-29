"use client";
import Link from "next/link";
import { useState } from "react";
import { Plus, Star } from "lucide-react";
import { ClearanceLoading } from "@/components/clearance-status";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { nextSeq } from "@/lib/clearance";
import { docState, newInstaller, rating, type Installer, type InstallerStatus } from "@/lib/field-work";
import type { User } from "@/lib/mock-data";
import { updateFieldWork, useFieldWork } from "@/lib/stores";
import { ProfileForm } from "./profile-form";

const variantFor: Record<InstallerStatus, BadgeProps["variant"]> = { Applied: "warning", Empanelled: "success", Suspended: "destructive" };

export const InstallerBadge = ({ status }: { status: InstallerStatus }) => <Badge variant={variantFor[status]}>{status}</Badge>;

export function Rating({ installer }: { installer: Installer }) {
  const value = rating(installer);
  if (value === null) return <span className="text-sm text-muted-foreground">No rating</span>;
  return (
    <span className="inline-flex items-center gap-1 text-sm whitespace-nowrap">
      <Star className="h-4 w-4 fill-saffron text-saffron" />
      <strong>{value.toFixed(1)}</strong>
      <span className="text-muted-foreground">of 5 ({installer.scores.length})</span>
    </span>
  );
}

export function InstallerList({ user }: { user: User }) {
  const state = useFieldWork();
  const [adding, setAdding] = useState(false);
  if (!state) return <ClearanceLoading />;

  return (
    <>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Installer empanelment</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Firms, ratings and document expiry. A firm with an expired document cannot get new inspections.
          </p>
        </div>
        <Button onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add firm</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Firm</TableHead>
                <TableHead>Work</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Documents</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.installers.map((i) => (
                <TableRow key={i.id}>
                  <TableCell className="min-w-[200px]">
                    <div className="font-medium">{i.name}</div>
                    <div className="text-xs text-muted-foreground"><span className="font-mono">{i.id}</span> • {i.area}</div>
                  </TableCell>
                  <TableCell>{i.categories.join(", ")}</TableCell>
                  <TableCell><Rating installer={i} /></TableCell>
                  <TableCell className="min-w-[160px]"><DocumentAlerts installer={i} /></TableCell>
                  <TableCell><InstallerBadge status={i.status} /></TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/portal/installers/${i.id}`}>Open<span className="sr-only"> {i.name}</span></Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add firm</DialogTitle>
            <DialogDescription>The status is “Applied” until DNRE accepts the documents.</DialogDescription>
          </DialogHeader>
          <ProfileForm
            submitLabel="Add firm"
            onSave={(profile) => {
              updateFieldWork((s) => {
                const id = `EMP-${new Date().getFullYear()}-${String(nextSeq(s.installers)).padStart(4, "0")}`;
                return { ...s, installers: [...s.installers, newInstaller(id, profile, user)] };
              });
              setAdding(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function DocumentAlerts({ installer }: { installer: Installer }) {
  const alerts = installer.documents
    .map((d) => ({ name: d.name, state: d.renewal ? "New copy to check" : docState(d) }))
    .filter((d) => d.state !== "Valid");
  if (alerts.length === 0) return <span className="text-sm text-muted-foreground">All valid</span>;
  return (
    <ul className="space-y-1 text-xs">
      {alerts.map((a) => (
        <li key={a.name} className={["Expired", "Missing"].includes(a.state) ? "text-destructive" : ""}>
          <strong>{a.state}:</strong> {a.name}
        </li>
      ))}
    </ul>
  );
}
