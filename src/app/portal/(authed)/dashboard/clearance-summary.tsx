"use client";
import Link from "next/link";
import { ArrowRight, Building2, Clock, Inbox, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/stat-card";
import { ClearanceBadge, ClearanceLoading, SlaTag } from "@/components/clearance-status";
import { isComplete, isFinal, needsAction, sla } from "@/lib/clearance";
import { useClearances } from "@/lib/stores";
import type { Role } from "@/lib/mock-data";
import { RequestCard } from "../clearances/request-list";

/** Clearance section for the applicant dashboard. */
export function MyClearances({ userId }: { userId: string }) {
  const state = useClearances();
  const open = state?.requests.filter((r) => r.applicantId === userId && !isComplete(r)) ?? [];

  return (
    <section className="mb-10">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight">Single Window Clearance</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Request net-metering, grid connectivity and other approvals in one application.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm"><Link href="/portal/clearances">All requests</Link></Button>
          <Button asChild size="sm"><Link href="/portal/clearances/new">New request</Link></Button>
        </div>
      </div>
      {!state ? (
        <ClearanceLoading />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {open.slice(0, 2).map((r) => <RequestCard key={r.id} request={r} />)}
        </div>
      )}
    </section>
  );
}

/** Pendency and ageing for the officer and administrator dashboards. */
export function ClearanceOverview({ role }: { role: Role }) {
  const state = useClearances();
  if (!state) return <ClearanceLoading />;

  const rows = state.requests.flatMap((request) =>
    request.items.map((item) => ({ request, item, ...sla(request, item) }))
  );
  const open = rows.filter((r) => !isFinal(r.item)).sort((a, b) => a.left - b.left);
  const decided = rows.filter((r) => isFinal(r.item));
  const average = decided.length ? Math.round(decided.reduce((s, r) => s + r.days, 0) / decided.length) : null;

  return (
    <section className="mt-8">
      <div className="flex items-end justify-between gap-3 mb-4">
        <h2 className="text-xl font-semibold tracking-tight">Single Window Clearance</h2>
        <Button asChild variant="link" size="sm">
          <Link href="/portal/clearances">Open queue <ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="For your action" value={open.filter((r) => needsAction(r.item, role)).length} icon={<Inbox className="h-5 w-5" />} />
        <StatCard label="Overdue" value={open.filter((r) => r.overdue).length} icon={<Clock className="h-5 w-5" />} />
        <StatCard label="With other departments" value={open.filter((r) => r.item.status === "Referred").length} icon={<Building2 className="h-5 w-5" />} />
        <StatCard label="Average days to decide" value={average ?? "None"} icon={<Timer className="h-5 w-5" />} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Closest to the time limit</CardTitle>
          <CardDescription>{open.length} open and {decided.length} decided clearances.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 divide-y">
          {open.slice(0, 4).map(({ request, item }) => (
            <Link
              key={`${request.id}-${item.id}`}
              href={`/portal/clearances/${request.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-4 hover:bg-muted/50 transition"
            >
              <div className="min-w-0">
                <div className="font-medium">{item.type.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {request.id} • {request.applicantName}, {request.project.location}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <SlaTag request={request} item={item} />
                <ClearanceBadge item={item} />
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </section>
  );
}
