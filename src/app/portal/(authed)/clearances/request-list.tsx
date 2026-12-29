"use client";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, FileCheck2, FilePlus } from "lucide-react";
import { DraftList } from "@/components/drafts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClearanceBadge, ClearanceLoading } from "@/components/clearance-status";
import { hasCertificate, isComplete, isFinal, needsAction, projectTitle, type ClearanceRequest } from "@/lib/clearance";
import { useClearances } from "@/lib/stores";
import { formatDate } from "@/lib/utils";

export function RequestList({ userId }: { userId: string }) {
  const state = useClearances();
  const mine = state?.requests.filter((r) => r.applicantId === userId);

  return (
    <>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Single Window Clearance</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track each clearance in your requests. A request is complete when all decisions are made.
          </p>
        </div>
        <Button asChild>
          <Link href="/portal/clearances/new">
            <FilePlus className="h-4 w-4" /> New request
          </Link>
        </Button>
      </div>

      <DraftList kind="clearances" userId={userId} />

      {!mine ? (
        <ClearanceLoading />
      ) : mine.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <div className="h-14 w-14 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center mb-4">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold mb-1">No clearance requests yet</h2>
          <p className="text-sm text-muted-foreground mb-5 max-w-sm mx-auto">
            Apply for one or more clearances for the same project in a single request.
          </p>
          <Button asChild>
            <Link href="/portal/clearances/new">
              Start a request <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {mine.map((r) => (
            <RequestCard key={r.id} request={r} />
          ))}
        </div>
      )}
    </>
  );
}

export function RequestCard({ request: r }: { request: ClearanceRequest }) {
  const decided = r.items.filter(isFinal).length;
  const waitingForYou = r.items.some((i) => needsAction(i, "applicant"));

  return (
    <Link
      href={`/portal/clearances/${r.id}`}
      className="rounded-xl border bg-card p-5 hover:shadow-md hover:border-primary/40 transition flex flex-col"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="text-xs text-muted-foreground font-mono mb-1">{r.id}</div>
          <div className="font-semibold leading-tight">
            {projectTitle(r.project)}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Submitted {formatDate(r.submittedOn)} • {r.project.location}
          </div>
        </div>
        <Badge variant={isComplete(r) ? "success" : waitingForYou ? "warning" : "muted"} className="shrink-0">
          {isComplete(r) ? "Complete" : waitingForYou ? "Your action needed" : "In progress"}
        </Badge>
      </div>
      <ul className="space-y-2.5 border-t pt-4 mb-4">
        {r.items.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
            <span>{i.type.name}</span>
            <ClearanceBadge item={i} />
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between text-sm text-muted-foreground">
        <span className="tabular-nums">
          {decided} of {r.items.length} decided
        </span>
        {hasCertificate(r) && (
          <span className="flex items-center gap-1.5 font-medium text-emerald">
            <FileCheck2 className="h-4 w-4" /> Certificate ready
          </span>
        )}
      </div>
    </Link>
  );
}
