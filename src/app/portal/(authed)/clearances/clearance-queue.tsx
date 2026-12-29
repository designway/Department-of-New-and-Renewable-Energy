"use client";
import Link from "next/link";
import { useState } from "react";
import { Eye, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClearanceBadge, ClearanceLoading, SlaTag } from "@/components/clearance-status";
import { isFinal, needsAction, sla, type ClearanceItem, type ClearanceRequest } from "@/lib/clearance";
import { useClearances } from "@/lib/stores";
import type { Role } from "@/lib/mock-data";

type Row = { request: ClearanceRequest; item: ClearanceItem };

export function ClearanceQueue({ role }: { role: Role }) {
  const state = useClearances();
  const [query, setQuery] = useState("");
  const [section, setSection] = useState("");

  if (!state) return <ClearanceLoading />;

  const all: Row[] = state.requests.flatMap((request) => request.items.map((item) => ({ request, item })));
  const sections = [...new Set(all.map((r) => r.item.type.section))].sort();
  const q = query.trim().toLowerCase();
  const rows = all
    .filter(({ item }) => !section || item.type.section === section)
    .filter(({ request, item }) =>
      `${request.id} ${request.applicantName} ${request.project.location} ${item.type.name}`.toLowerCase().includes(q)
    )
    .sort((a, b) => sla(a.request, a.item).left - sla(b.request, b.item).left);

  const tabs = [
    { value: "action", label: "For your action", rows: rows.filter((r) => needsAction(r.item, role)) },
    { value: "waiting", label: "With others", rows: rows.filter((r) => !isFinal(r.item) && !needsAction(r.item, role)) },
    { value: "decided", label: "Decided", rows: rows.filter((r) => isFinal(r.item)) },
  ];

  return (
    <>
      <div className="mb-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clearance queue</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {role === "admin"
              ? "Approve the clearances that officers recommend, and monitor delays."
              : "Review requests, refer them to other departments and record decisions."}
          </p>
        </div>
        <search className="flex flex-col sm:flex-row gap-2">
          <select
            aria-label="DNRE section"
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option value="">All sections</option>
            {sections.map((s) => <option key={s}>{s}</option>)}
          </select>
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search the queue"
              placeholder="Search applicant, ID or place"
              className="pl-9 sm:w-72"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </search>
      </div>

      <Tabs defaultValue="action">
        <TabsList className="h-auto flex-wrap justify-start">
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label} <Badge variant={t.value === "action" ? "warning" : "muted"} className="ml-2">{t.rows.length}</Badge>
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((t) => (
          <TabsContent key={t.value} value={t.value}>
            <QueueTable rows={t.rows} />
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}

function QueueTable({ rows }: { rows: Row[] }) {
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request</TableHead>
              <TableHead>Clearance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Service level</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ request, item }) => (
              <TableRow key={`${request.id}-${item.id}`}>
                <TableCell>
                  <div className="font-medium whitespace-nowrap">{request.applicantName}</div>
                  <div className="text-xs text-muted-foreground font-mono whitespace-nowrap">{request.id}</div>
                </TableCell>
                <TableCell className="min-w-[220px]">
                  <div>{item.type.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {item.type.section} • {request.project.capacity}, {request.project.location}
                  </div>
                </TableCell>
                <TableCell className="min-w-[180px]">
                  <ClearanceBadge item={item} />
                  {item.status === "Under Review" && item.recommended && (
                    <div className="text-xs text-muted-foreground mt-1">With the Director</div>
                  )}
                </TableCell>
                <TableCell><SlaTag request={request} item={item} /></TableCell>
                <TableCell className="text-right">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/portal/clearances/${request.id}`}>
                      <Eye className="h-4 w-4" /> Open<span className="sr-only"> {request.id}</span>
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">
                  No clearances here.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
