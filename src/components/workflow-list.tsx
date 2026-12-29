import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import type { WorkflowStep } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

const icon = {
  approved: <CheckCircle2 className="h-5 w-5 text-emerald" />,
  rejected: <XCircle className="h-5 w-5 text-destructive" />,
  in_progress: <Loader2 className="h-5 w-5 text-saffron" />,
  pending: <Circle className="h-5 w-5 text-muted-foreground" />,
};

export function WorkflowList({ steps }: { steps: WorkflowStep[] }) {
  return (
    <ol className="space-y-5">
      {steps.map((step, i) => (
        <li key={step.stage} className="flex gap-3">
          <div className="shrink-0">
            {icon[step.status]}
            {i < steps.length - 1 && <div className="ml-[9px] mt-1 h-6 w-px bg-border" />}
          </div>
          <div className="flex-1 min-w-0 -mt-0.5 pb-1">
            <div className="text-sm font-medium">{step.stage}</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {step.actor}{step.date ? ` • ${formatDate(step.date)}` : ""}
            </div>
            {step.remarks && <div className="text-xs italic text-muted-foreground mt-1 break-words">“{step.remarks}”</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
