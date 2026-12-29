import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function WizardSteps({ steps, step }: { steps: string[]; step: number }) {
  return (
    <ol className="mb-6 flex flex-wrap items-center gap-2" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === step ? "step" : undefined} className="flex flex-1 md:flex-none items-center gap-2">
          <span
            className={cn(
              "h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
              i < step && "bg-emerald text-white",
              i === step && "bg-primary text-primary-foreground",
              i > step && "bg-muted text-muted-foreground"
            )}
          >
            {i < step ? <Check className="h-4 w-4" /> : i + 1}
          </span>
          <span className={cn("sr-only md:not-sr-only text-sm whitespace-nowrap", i === step ? "font-semibold" : "text-muted-foreground")}>{s}</span>
          {i < steps.length - 1 && <span className="h-px flex-1 md:w-6 bg-border mx-1" />}
        </li>
      ))}
    </ol>
  );
}
