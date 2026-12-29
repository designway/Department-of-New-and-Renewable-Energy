"use client";
import Link from "next/link";
import { useState } from "react";
import { FilePen, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { removeDraft, type Draft } from "@/lib/drafts";
import { useDrafts } from "@/lib/stores";
import { formatDateTime } from "@/lib/utils";

export function DraftList({ kind, userId }: { kind: Draft["kind"]; userId: string }) {
  const drafts = useDrafts()?.filter((d) => d.kind === kind && d.userId === userId);
  if (!drafts?.length) return null;
  return (
    <section className="mb-6 rounded-xl border bg-card p-5" aria-labelledby="drafts">
      <h2 id="drafts" className="font-semibold mb-3">Drafts</h2>
      <ul className="divide-y">
        {drafts.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <div className="text-sm font-medium">{d.title}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{d.progress}, saved {formatDateTime(d.savedAt)}</div>
            </div>
            <div className="flex gap-2">
              <Button asChild size="sm">
                <Link href={`/portal/${kind}/new?draft=${d.id}`}><FilePen className="h-4 w-4" /> Continue<span className="sr-only"> {d.title}</span></Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.confirm(`Delete the draft “${d.title}” and its files?`) && removeDraft(d.id, d.files)}
              >
                <Trash2 className="h-4 w-4" /><span className="sr-only">Delete {d.title}</span>
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SaveDraftButton({ onSave, disabled }: { onSave: () => void; disabled?: boolean }) {
  const [savedAt, setSavedAt] = useState("");
  return (
    <>
      <span role="status" className="text-xs text-muted-foreground">{savedAt && `Draft saved at ${savedAt}`}</span>
      <Button
        type="button"
        variant="ghost"
        disabled={disabled}
        onClick={() => {
          onSave();
          setSavedAt(new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit" }));
        }}
      >
        Save as draft
      </Button>
    </>
  );
}
