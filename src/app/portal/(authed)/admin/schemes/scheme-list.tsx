"use client";
import Link from "next/link";
import { Edit3, Plus } from "lucide-react";
import { ListFilter } from "@/components/list-filter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { matches } from "@/lib/search";
import { useSchemes } from "@/lib/stores";
import { formatCurrency, formatDate } from "@/lib/utils";

const statusVariant = { Active: "success", Upcoming: "warning", Closed: "muted" } as const;

export function SchemeList({ q }: { q: string }) {
  const schemes = useSchemes();
  const list = schemes.filter((s) => matches(q, s.name, s.category, s.status));
  return (
    <>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Schemes Administration</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Add a scheme, or change its text, amount, documents and status. The website shows the change immediately.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/portal/admin/schemes/new"><Plus className="h-4 w-4" /> New scheme</Link>
          </Button>
        </div>
      </div>

      <ListFilter action="/portal/admin/schemes" query={q} hint="Name, category or status" count={list.length} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All schemes</CardTitle>
          <CardDescription>{schemes.length} schemes configured across all categories.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Max Subsidy</TableHead>
                <TableHead className="text-right">Beneficiaries</TableHead>
                <TableHead className="text-right">Disbursed</TableHead>
                <TableHead>Launched</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <div className="font-medium">{s.shortName}</div>
                    <div className="text-xs text-muted-foreground line-clamp-1 max-w-[320px]">{s.name}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{s.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[s.status]}>{s.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {s.maxSubsidy > 0 ? formatCurrency(s.maxSubsidy) : "—"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{s.beneficiaries.toLocaleString("en-IN")}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCurrency(s.totalDisbursed)}</TableCell>
                  <TableCell className="text-sm">{formatDate(s.launchedOn)}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/portal/admin/schemes/${s.slug}`}><Edit3 className="h-4 w-4" /> Edit<span className="sr-only"> {s.shortName}</span></Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
