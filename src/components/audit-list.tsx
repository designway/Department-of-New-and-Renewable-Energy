import type { AuditEntry } from "@/lib/clearance";
import { formatDateTime } from "@/lib/utils";

/** Append-only history, newest first. */
export function AuditList({ entries }: { entries: AuditEntry[] }) {
  return (
    <ol className="space-y-4 text-sm">
      {[...entries].reverse().map((e, i) => (
        <li key={i} className="border-l-2 border-border pl-3">
          <div className="font-medium">{e.action}</div>
          {e.clearance && <div className="text-xs text-muted-foreground">{e.clearance}</div>}
          {e.note && <div className="text-xs mt-1 break-words">“{e.note}”</div>}
          <div className="text-xs text-muted-foreground mt-1">{e.actor} • {formatDateTime(e.at)}</div>
        </li>
      ))}
    </ol>
  );
}
