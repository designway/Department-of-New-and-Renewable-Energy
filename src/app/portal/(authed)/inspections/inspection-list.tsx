"use client";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { ClearanceLoading } from "@/components/clearance-status";
import { isLate, type Inspection } from "@/lib/field-work";
import type { User } from "@/lib/mock-data";
import { useFieldWork } from "@/lib/stores";
import { formatDate } from "@/lib/utils";

const variantFor: Record<Inspection["status"], BadgeProps["variant"]> = {
  "To assign": "warning",
  Assigned: "secondary",
  "Report sent": "default",
  Accepted: "success",
};

export function InspectionBadge({ inspection }: { inspection: Inspection }) {
  return isLate(inspection) ? (
    <Badge variant="destructive">Overdue</Badge>
  ) : (
    <Badge variant={variantFor[inspection.status]}>{inspection.status}</Badge>
  );
}

export function InspectionList({ user }: { user: User }) {
  const state = useFieldWork();
  if (!state) return <ClearanceLoading />;

  const staff = user.role !== "installer";
  const firm = state.installers.find((i) => i.userId === user.id);
  const mine = staff ? state.inspections : state.inspections.filter((x) => x.inspectorId === firm?.id);
  // The groups that need an action from this user come first.
  const order: Inspection["status"][] = staff ? ["Report sent", "To assign", "Assigned", "Accepted"] : ["Assigned", "Report sent", "Accepted"];

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">{staff ? "Site inspections" : "My inspections"}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {staff
            ? "Assign an empanelled inspector, then accept the report or send it back."
            : `${firm?.name ?? "No firm"}. Visit the site, take photographs and send the report.`}
        </p>
      </div>
      {mine.length === 0 && <p className="text-sm text-muted-foreground">There are no inspections for you.</p>}
      <div className="space-y-8">
        {order.map((status) => {
          const rows = mine.filter((x) => x.status === status);
          if (rows.length === 0) return null;
          return (
            <section key={status}>
              <h2 className="font-semibold mb-3">{status} ({rows.length})</h2>
              <ul className="grid md:grid-cols-2 gap-4">
                {rows.map((x) => (
                  <li key={x.id}>
                    <Link href={`/portal/inspections/${x.id}`} className="block h-full rounded-xl border bg-card p-5 hover:shadow-md hover:border-primary/40 transition">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs text-muted-foreground font-mono mb-1">{x.id}</div>
                          <div className="font-semibold leading-tight">{x.scheme}</div>
                        </div>
                        <InspectionBadge inspection={x} />
                      </div>
                      <div className="text-sm mt-3">{x.applicant}, {x.capacity}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0" /> {x.location}
                      </div>
                      {x.status === "Assigned" && x.dueOn && (
                        <div className="text-sm mt-2">Report due on <strong>{formatDate(x.dueOn)}</strong></div>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
