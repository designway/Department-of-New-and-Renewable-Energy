import { AlertTriangle, Loader2 } from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { sla, statusLabel, type ClearanceItem, type ClearanceRequest, type ClearanceStatus } from "@/lib/clearance";

const variantFor: Record<ClearanceStatus, BadgeProps["variant"]> = {
  Submitted: "muted",
  "Under Review": "secondary",
  Referred: "default",
  "Objection Raised": "warning",
  Cleared: "success",
  Rejected: "destructive",
};

export function ClearanceBadge({ item }: { item: ClearanceItem }) {
  return <Badge variant={variantFor[item.status]}>{statusLabel(item)}</Badge>;
}

export function SlaTag({ request, item }: { request: ClearanceRequest; item: ClearanceItem }) {
  const { days, left, overdue } = sla(request, item);
  if (item.finalisedOn) {
    return <span className="text-xs text-muted-foreground">Decided in {days} of {item.type.slaDays} days</span>;
  }
  if (overdue) {
    return (
      <Badge variant="destructive" className="text-[10px] whitespace-nowrap">
        <AlertTriangle className="h-3 w-3 mr-1" /> {-left} {left === -1 ? "day" : "days"} overdue
      </Badge>
    );
  }
  return (
    <span className="text-xs text-muted-foreground whitespace-nowrap">
      Day {days} of {item.type.slaDays}
    </span>
  );
}

export function ClearanceLoading() {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" /> Loading…
    </div>
  );
}
