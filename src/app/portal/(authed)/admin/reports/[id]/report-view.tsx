"use client";
import Link from "next/link";
import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { ClearanceLoading } from "@/components/clearance-status";
import { GoaMap } from "@/components/goa-map";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { dateInGoa } from "@/lib/field-work";
import { filterRows, reports, toCsv, toXlsx, type Cell, type Column, type Filters, type Grid } from "@/lib/reports";
import { useApplications, useClearances, useFieldWork, useSchemes } from "@/lib/stores";
import { cn, formatCurrency, formatDate, formatDateTime } from "@/lib/utils";

const noFilter: Filters = { text: "", from: "", to: "", selects: {} };

function show(value: Cell, kind: Column["kind"]) {
  if (value === "") return "";
  if (kind === "date") return formatDate(String(value));
  if (kind === "money") return formatCurrency(Number(value));
  return typeof value === "number" ? value.toLocaleString("en-IN") : value;
}

function download(data: BlobPart, type: string, name: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ReportView({ id, user }: { id: string; user: string }) {
  const clearances = useClearances();
  const field = useFieldWork();
  const applications = useApplications();
  const schemes = useSchemes();
  const [filters, setFilters] = useState(noFilter);
  if (!clearances || !field) return <ClearanceLoading />;

  const report = reports[id]({ applications, schemes, clearances, field });
  const rows = filterRows(report, filters);
  const grid: Grid = { columns: report.columns, rows };
  const summary = report.summary?.(rows);
  const dateColumn = report.columns.find((c) => c.kind === "date");
  const set = (change: Partial<Filters>) => setFilters((f) => ({ ...f, ...change }));
  const file = `dnre-${id}-${dateInGoa(Date.now())}`;
  const active = [
    filters.text && `Text: ${filters.text}`,
    ...Object.entries(filters.selects).map(([i, v]) => v && `${report.columns[Number(i)].label}: ${v}`),
    filters.from && `${dateColumn?.label} from ${formatDate(filters.from)}`,
    filters.to && `${dateColumn?.label} to ${formatDate(filters.to)}`,
  ].filter(Boolean);

  return (
    <>
      <style>{"@media print { @page { size: A4 landscape; margin: 10mm; } }"}</style>
      <div className="text-xs text-muted-foreground mb-2 print:hidden">
        <Link href="/portal/admin/reports" className="hover:underline">MIS & Reports</Link> / {report.title}
      </div>
      <div className="mb-6 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
        <div>
          <p className="hidden print:block text-sm">Department of New and Renewable Energy, Government of Goa</p>
          <h1 className="text-2xl font-semibold tracking-tight">{report.title}</h1>
          <p className="text-muted-foreground text-sm mt-1">{report.description}</p>
          <p className="text-muted-foreground text-xs mt-1">
            Sample data. Made on {formatDateTime(new Date().toISOString())} by {user}.
            {active.length > 0 && ` ${active.join("; ")}.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button
            onClick={() =>
              download(
                toXlsx([{ name: "Report", grid }, ...(summary ? [{ name: "Summary", grid: summary }] : [])]) as BlobPart,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                `${file}.xlsx`
              )
            }
          >
            <Download className="h-4 w-4" /> Excel
          </Button>
          <Button variant="outline" onClick={() => download(toCsv(grid), "text/csv;charset=utf-8", `${file}.csv`)}>
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button variant="outline" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print or save as PDF</Button>
        </div>
      </div>

      <search className="block mb-4 print:hidden">
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end [&_label]:block">
          <div className="col-span-2 sm:flex-1 sm:min-w-52">
            <Label htmlFor="r-text">Search</Label>
            <Input id="r-text" type="search" value={filters.text} onChange={(e) => set({ text: e.target.value })} className="mt-1.5" />
          </div>
          {report.columns.map((c, i) =>
            c.filter ? (
              <div key={c.label}>
                <Label htmlFor={`r-${i}`}>{c.label}</Label>
                <select
                  id={`r-${i}`}
                  value={filters.selects[i] ?? ""}
                  onChange={(e) => set({ selects: { ...filters.selects, [i]: e.target.value } })}
                  className="mt-1.5 h-10 w-full sm:max-w-52 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="">All</option>
                  {[...new Set(report.rows.map((r) => r[i]))].filter(Boolean).sort().map((v) => <option key={v}>{v}</option>)}
                </select>
              </div>
            ) : null
          )}
          {dateColumn && (
            <>
              <div>
                <Label htmlFor="r-from">{dateColumn.label} from</Label>
                <Input id="r-from" type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => set({ from: e.target.value })} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="r-to">{dateColumn.label} to</Label>
                <Input id="r-to" type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => set({ to: e.target.value })} className="mt-1.5" />
              </div>
            </>
          )}
          {active.length > 0 && <Button type="button" variant="ghost" onClick={() => setFilters(noFilter)}>Clear</Button>}
        </div>
      </search>

      {id === "beneficiary-map" && summary && (
        <GoaMap
          values={summary.rows.map(([taluka, district, beneficiaries, paid]) => ({
            taluka: String(taluka),
            district: String(district),
            beneficiaries: Number(beneficiaries),
            paid: Number(paid),
          }))}
        />
      )}
      {summary && <GridTable grid={summary} caption={summary.title} />}
      <GridTable grid={grid} caption={`${rows.length} of ${report.rows.length} rows`} live />
    </>
  );
}

function GridTable({ grid, caption, live }: { grid: Grid; caption: string; live?: boolean }) {
  return (
    <section className="mb-6">
      <h2 role={live ? "status" : undefined} className="font-semibold text-sm mb-2">{caption}</h2>
      <div className="rounded-xl border bg-card overflow-hidden print:rounded-none [&>div]:print:overflow-visible">
        <Table className="print:text-[9px]">
          <TableHeader>
            <TableRow>
              {grid.columns.map((c) => (
                <TableHead key={c.label} className={cn("print:h-auto print:p-1", ["number", "money"].includes(c.kind ?? "") && "text-right")}>
                  {c.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {grid.rows.map((r, n) => (
              <TableRow key={n} className="break-inside-avoid">
                {r.map((v, i) => {
                  const { kind } = grid.columns[i];
                  return (
                    <TableCell
                      key={i}
                      className={cn(
                        "py-3 print:p-1",
                        (kind || /^[A-Z]{3}-\d{4}-\d{4}$/.test(String(v))) && "whitespace-nowrap tabular-nums",
                        kind && kind !== "date" && "text-right",
                        v === "Overdue" && "text-destructive font-medium"
                      )}
                    >
                      {show(v, kind)}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {grid.rows.length === 0 && <p className="p-4 text-sm text-muted-foreground">No rows for these filters.</p>}
      </div>
    </section>
  );
}
