"use client";
import Link from "next/link";
import { ChevronRight, FileBarChart } from "lucide-react";
import { ClearanceLoading } from "@/components/clearance-status";
import { reports } from "@/lib/reports";
import { useApplications, useClearances, useFieldWork, useSchemes } from "@/lib/stores";

export function ReportList() {
  const clearances = useClearances();
  const field = useFieldWork();
  const applications = useApplications();
  const schemes = useSchemes();
  if (!clearances || !field) return <ClearanceLoading />;
  return (
    <ul className="divide-y">
      {Object.entries(reports).map(([id, make]) => {
        const r = make({ applications, schemes, clearances, field });
        return (
          <li key={id}>
            <Link href={`/portal/admin/reports/${id}`} className="flex items-center gap-3 p-4 hover:bg-muted/50 transition">
              <FileBarChart className="h-5 w-5 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium">{r.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{r.description}</div>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">{r.rows.length} rows</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
