"use client";
import Link from "next/link";
import { Award, IndianRupee } from "lucide-react";
import { DocActions } from "@/components/doc-actions";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { sanctionOrder } from "@/lib/documents";
import type { User } from "@/lib/mock-data";
import { useApplications } from "@/lib/stores";
import { formatCurrency, formatDate } from "@/lib/utils";

export function SanctionList({ user }: { user: User }) {
  const scoped = useApplications().filter((a) => a.sanctionNo && (user.role !== "applicant" || a.applicantId === user.id));

  const disbursed = scoped.filter((a) => a.status === "Disbursed");
  const totalAmount = scoped.reduce((s, a) => s + a.amount, 0);

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Sanctions & Disbursement</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Sanction orders issued and subsidy disbursement status via DBT / PFMS.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Total sanctions" value={scoped.length} icon={<Award className="h-5 w-5" />} />
        <StatCard label="Disbursed" value={disbursed.length} icon={<IndianRupee className="h-5 w-5" />} />
        <StatCard label="Total value" value={formatCurrency(totalAmount)} icon={<IndianRupee className="h-5 w-5" />} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sanction Orders</CardTitle>
          <CardDescription>View an order on this page, or download the PDF.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sanction No.</TableHead>
                <TableHead>Application</TableHead>
                <TableHead>Beneficiary</TableHead>
                <TableHead>Scheme</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Order</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scoped.map((a) => {
                const issuedDate = a.workflow.find((w) => w.stage === "Sanction")?.date;
                return (
                  <TableRow key={a.id}>
                    <TableCell className="font-mono text-xs">{a.sanctionNo}</TableCell>
                    <TableCell>
                      <Link href={`/portal/applications/${a.id}`} className="hover:underline font-mono text-xs">
                        {a.id}
                      </Link>
                    </TableCell>
                    <TableCell>{a.applicantName}</TableCell>
                    <TableCell className="max-w-[220px] truncate">{a.schemeName}</TableCell>
                    <TableCell className="text-sm">{issuedDate ? formatDate(issuedDate) : "—"}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{formatCurrency(a.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={a.status === "Disbursed" ? "success" : "warning"}>
                        {a.status === "Disbursed" ? "Disbursed" : "Sanction issued"}
                      </Badge>
                    </TableCell>
                    <TableCell><DocActions name={`Sanction order ${a.sanctionNo}`} pdf={sanctionOrder(a)} className="flex-nowrap" /></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
