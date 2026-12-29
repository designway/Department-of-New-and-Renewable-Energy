import type { Application } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";

/** Answers of the applicant, for the applicant and for DNRE. */
export function ApplicationFacts({ application: a }: { application: Application }) {
  const facts: [string, string | undefined][] = [
    ["Applicant", a.applicantName],
    ["Submitted on", formatDate(a.submittedOn)],
    ["Location", `${a.location}, ${a.taluka} taluka`],
    ["Capacity / size", a.capacity],
    ["Subsidy claimed", formatCurrency(a.amount)],
    ["Sanction number", a.sanctionNo],
    ...Object.entries(a.details ?? {}),
  ];
  return (
    <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
      {facts.map(([label, value]) =>
        value ? (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-medium mt-1 break-words">{value}</dd>
          </div>
        ) : null
      )}
    </dl>
  );
}
