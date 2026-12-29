"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ClearanceLoading } from "@/components/clearance-status";
import type { Grievance } from "@/lib/grievance";
import { updateGrievances, useGrievances } from "@/lib/stores";
import { formatDate } from "@/lib/utils";

export function GrievanceList({ officer }: { officer: string }) {
  const list = useGrievances();
  if (!list) return <ClearanceLoading />;

  const open = list.filter((g) => !g.reply);
  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Grievances</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {open.length} open. The citizen sees your reply on the Contact page.
        </p>
      </div>
      <div className="space-y-4">
        {[...open, ...list.filter((g) => g.reply)].map((g) => <GrievanceCard key={g.id} grievance={g} officer={officer} />)}
      </div>
    </>
  );
}

function GrievanceCard({ grievance: g, officer }: { grievance: Grievance; officer: string }) {
  const reply = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("reply")).trim();
    if (!text) return;
    updateGrievances((list) =>
      list.map((x) => (x.id === g.id ? { ...x, reply: { text, at: new Date().toISOString(), by: officer } } : x))
    );
  };

  return (
    <Card>
      <CardContent className="p-5 space-y-3 text-sm">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-semibold text-base">{g.category}</h2>
            <div className="text-xs text-muted-foreground mt-0.5">
              <span className="font-mono">{g.id}</span> • {g.name}, {g.phone} • {formatDate(g.submittedOn)}
              {g.reference && <> • About {g.reference}</>}
            </div>
          </div>
          <Badge variant={g.reply ? "success" : "warning"}>{g.reply ? "Closed" : "Open"}</Badge>
        </div>
        <p className="whitespace-pre-line break-words">{g.message}</p>
        {g.reply ? (
          <div className="rounded-md bg-muted/50 p-3">
            <p className="break-words">{g.reply.text}</p>
            <p className="text-xs text-muted-foreground mt-1">{g.reply.by} • {formatDate(g.reply.at)}</p>
          </div>
        ) : (
          <form onSubmit={reply} className="border-t pt-4 space-y-3">
            <div>
              <Label htmlFor={`reply-${g.id}`}>Reply to the citizen</Label>
              <Textarea id={`reply-${g.id}`} name="reply" required rows={3} className="mt-1.5" />
            </div>
            <Button type="submit" size="sm">Send reply and close</Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
