"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { AuditList } from "@/components/audit-list";
import { ClearanceLoading } from "@/components/clearance-status";
import { NotAvailable } from "@/components/not-available";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useReady } from "@/lib/browser-store";
import { dateInGoa } from "@/lib/field-work";
import type { Scheme } from "@/lib/mock-data";
import { saveScheme, schemeCategories, schemeStatuses, toLines } from "@/lib/scheme";
import { updateSchemes, useSchemes } from "@/lib/stores";

const selectClass =
  "mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function SchemeEditor({ slug, actor }: { slug?: string; actor: string }) {
  const ready = useReady();
  const router = useRouter();
  const schemes = useSchemes();
  const [message, setMessage] = useState({ text: "", error: false });
  // The fields take their first values from the saved state, which the server does not know.
  if (!ready) return <ClearanceLoading />;
  const scheme = schemes.find((s) => s.slug === slug);
  if (slug && !scheme) return <NotAvailable what="Scheme" back="/portal/admin/schemes" />;

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    try {
      const next = saveScheme(
        schemes,
        scheme?.id,
        {
          name: text("name"),
          shortName: text("shortName"),
          category: text("category") as Scheme["category"],
          description: text("description"),
          maxSubsidy: Number(text("maxSubsidy")),
          eligibility: toLines(text("eligibility")),
          documentsRequired: toLines(text("documents")),
          launchedOn: text("launchedOn"),
          status: text("status") as Scheme["status"],
        },
        actor
      );
      updateSchemes(() => next);
      setMessage({ text: next === schemes ? "There is no change to save." : "Scheme saved. The website shows it now.", error: false });
      if (!scheme) router.replace(`/portal/admin/schemes/${next.at(-1)!.slug}`);
    } catch (problem) {
      setMessage({ text: (problem as Error).message, error: true });
    }
  };

  return (
    <>
      <div className="mb-6">
        <div className="text-xs text-muted-foreground mb-2">
          <Link href="/portal/admin/schemes" className="hover:underline">Schemes</Link> / {scheme ? scheme.shortName : "New"}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{scheme ? scheme.name : "New scheme"}</h1>
          {scheme && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/schemes/${scheme.slug}`}><ExternalLink className="h-4 w-4" /> See it on the website</Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 min-w-0">
          <CardContent className="p-4 md:p-6">
            <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" required maxLength={120} defaultValue={scheme?.name} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="shortName">Short name</Label>
                <Input id="shortName" name="shortName" required maxLength={40} defaultValue={scheme?.shortName} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <select id="category" name="category" defaultValue={scheme?.category} className={selectClass}>
                  {schemeCategories.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" required rows={3} maxLength={600} defaultValue={scheme?.description} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="maxSubsidy">Maximum subsidy (₹)</Label>
                <Input id="maxSubsidy" name="maxSubsidy" type="number" required min={0} step={1} defaultValue={scheme?.maxSubsidy} aria-describedby="max-help" className="mt-1.5" />
                <p id="max-help" className="text-xs text-muted-foreground mt-1.5">Use 0 if there is no fixed amount.</p>
              </div>
              <div>
                <Label htmlFor="launchedOn">Start date</Label>
                <Input id="launchedOn" name="launchedOn" type="date" required defaultValue={scheme?.launchedOn ?? dateInGoa(Date.now())} className="mt-1.5" />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="eligibility">Eligibility</Label>
                <Textarea id="eligibility" name="eligibility" required rows={5} defaultValue={scheme?.eligibility.join("\n")} aria-describedby="eligibility-help" className="mt-1.5" />
                <p id="eligibility-help" className="text-xs text-muted-foreground mt-1.5">Write one rule on each line.</p>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="documents">Documents</Label>
                <Textarea id="documents" name="documents" required rows={5} defaultValue={scheme?.documentsRequired.join("\n")} aria-describedby="documents-help" className="mt-1.5" />
                <p id="documents-help" className="text-xs text-muted-foreground mt-1.5">Write one document on each line. The application form asks for these files.</p>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <select id="status" name="status" defaultValue={scheme?.status ?? "Upcoming"} aria-describedby="status-help" className={selectClass}>
                  {schemeStatuses.map((s) => <option key={s}>{s}</option>)}
                </select>
                <p id="status-help" className="text-xs text-muted-foreground mt-1.5">Citizens can apply only when the status is “Active”.</p>
              </div>
              <div className="sm:col-span-2 flex flex-wrap items-center gap-3 border-t pt-4">
                <Button type="submit">Save scheme</Button>
                <p role="status" className={`text-sm ${message.error ? "text-destructive" : "text-emerald"}`}>{message.text}</p>
              </div>
            </form>
          </CardContent>
        </Card>

        <aside>
          <Card>
            <CardHeader><CardTitle className="text-base">History</CardTitle></CardHeader>
            <CardContent>
              {scheme?.log ? <AuditList entries={scheme.log} /> : <p className="text-sm text-muted-foreground">No changes yet.</p>}
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
