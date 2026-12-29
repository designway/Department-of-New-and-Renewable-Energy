"use client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatCard } from "@/components/stat-card";
import { ReportList } from "./report-list";
import { byTaluka, districts } from "@/lib/goa";
import { useApplications, useSchemes } from "@/lib/stores";
import { formatCurrency } from "@/lib/utils";
import { FileBarChart, TrendingUp, Users, IndianRupee, MapPin } from "lucide-react";

export function ReportOverview() {
  const applications = useApplications();
  const schemes = useSchemes();
  const totalDisbursed = schemes.reduce((s, x) => s + x.totalDisbursed, 0);
  const totalBeneficiaries = schemes.reduce((s, x) => s + x.beneficiaries, 0);
  const approvalRate = Math.round(
    (applications.filter((a) => ["Sanctioned", "Disbursed"].includes(a.status)).length / applications.length) * 100
  );

  const byCategory = schemes.reduce<Record<string, { disbursed: number; beneficiaries: number }>>((acc, s) => {
    acc[s.category] = acc[s.category] || { disbursed: 0, beneficiaries: 0 };
    acc[s.category].disbursed += s.totalDisbursed;
    acc[s.category].beneficiaries += s.beneficiaries;
    return acc;
  }, {});

  const byStatus = applications.reduce<Record<string, number>>((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  const statusColor: Record<string, string> = {
    Submitted: "bg-blue-500",
    "Under Verification": "bg-saffron",
    Scrutiny: "bg-saffron/70",
    Approved: "bg-emerald",
    Rejected: "bg-destructive",
    Sanctioned: "bg-emerald/80",
    Disbursed: "bg-emerald",
    Draft: "bg-muted-foreground",
  };

  return (
    <>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">MIS & Reports</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Real-time analytics on scheme performance, beneficiaries, and fund utilisation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatCard label="Total disbursed" value={formatCurrency(totalDisbursed)} icon={<IndianRupee className="h-5 w-5" />} trend={{ value: "+12% vs last FY", positive: true }} />
        <StatCard label="Beneficiaries" value={totalBeneficiaries.toLocaleString("en-IN")} icon={<Users className="h-5 w-5" />} trend={{ value: "+284 this quarter", positive: true }} />
        <StatCard label="Approval rate" value={`${approvalRate}%`} icon={<TrendingUp className="h-5 w-5" />} trend={{ value: "+3% vs last quarter", positive: true }} />
        <StatCard label="Active schemes" value={schemes.filter((s) => s.status === "Active").length} icon={<FileBarChart className="h-5 w-5" />} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">By category</CardTitle>
            <CardDescription>Disbursement distribution across scheme categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(byCategory).map(([cat, data]) => {
                const pct = Math.round((data.disbursed / totalDisbursed) * 100);
                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between mb-1 text-sm">
                      <div className="font-medium">{cat}</div>
                      <div className="text-muted-foreground tabular-nums">{formatCurrency(data.disbursed)} • {pct}%</div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {data.beneficiaries.toLocaleString("en-IN")} beneficiaries
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Applications by status</CardTitle>
            <CardDescription>Current pipeline distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(byStatus).map(([status, count]) => {
                const pct = Math.round((count / applications.length) * 100);
                return (
                  <div key={status} className="flex items-center gap-3">
                    <div className={`h-3 w-3 rounded-sm ${statusColor[status] || "bg-muted"}`} />
                    <div className="flex-1 flex items-center justify-between text-sm">
                      <span className="font-medium">{status}</span>
                      <span className="text-muted-foreground tabular-nums">{count} • {pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" /> Coverage:{" "}
              {Object.keys(districts)
                .map((d) => `${d} ${byTaluka(100).filter((x) => x.district === d).reduce((n, x) => n + x.part, 0)}%`)
                .join(" • ")}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Standard reports</CardTitle>
          <CardDescription>Open a report to filter it, print it, or save it as an Excel, CSV or PDF file.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <ReportList />
        </CardContent>
      </Card>
    </>
  );
}
