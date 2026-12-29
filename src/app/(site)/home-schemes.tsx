"use client";
import Link from "next/link";
import { ArrowRight, BarChart3, BatteryCharging, FileText, Leaf, Lightbulb, ShieldCheck, Sun, Wind, Zap } from "lucide-react";
import { useT } from "@/components/lang-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSchemes } from "@/lib/stores";
import { formatCurrency } from "@/lib/utils";

const categoryIcon: Record<string, React.ReactNode> = {
  Solar: <Sun className="h-5 w-5" />,
  Wind: <Wind className="h-5 w-5" />,
  Biogas: <Leaf className="h-5 w-5" />,
  EV: <BatteryCharging className="h-5 w-5" />,
  "Energy Efficiency": <Lightbulb className="h-5 w-5" />,
};

export function StatsBar() {
  const t = useT();
  const schemes = useSchemes();
  const stats = {
    schemes: schemes.filter((s) => s.status === "Active").length,
    beneficiaries: schemes.reduce((s, x) => s + x.beneficiaries, 0),
    disbursed: schemes.reduce((s, x) => s + x.totalDisbursed, 0),
    capacity: "150+ MW",
  };
  return (
      <section className="border-b">
        <div className="container py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: "Active Schemes", value: stats.schemes, icon: <FileText className="h-5 w-5" /> },
              { label: "Beneficiaries", value: stats.beneficiaries.toLocaleString("en-IN"), icon: <ShieldCheck className="h-5 w-5" /> },
              { label: "Subsidy Disbursed", value: formatCurrency(stats.disbursed), icon: <Zap className="h-5 w-5" /> },
              { label: "RE Capacity Installed", value: stats.capacity, icon: <BarChart3 className="h-5 w-5" /> },
            ].map((s) => (
              <div key={s.label} className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  {s.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">{t(s.label)}</div>
                  <div className="text-2xl font-semibold tabular-nums">{s.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
  );
}

export function FeaturedSchemes() {
  const t = useT();
  const featured = useSchemes().filter((s) => s.status === "Active").slice(0, 4);
  return (
      <section className="container py-16">
        <div className="flex items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">{t("Flagship Schemes")}</h2>
            <p className="text-muted-foreground mt-1">{t("Curated renewable-energy programs open for applications.")}</p>
          </div>
          <Button asChild variant="link">
            <Link href="/schemes">{t("View all")} <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((scheme) => (
            <Card key={scheme.id} className="flex flex-col hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                    {categoryIcon[scheme.category]}
                  </div>
                  <Badge variant="secondary">{t(scheme.category)}</Badge>
                </div>
                <CardTitle className="text-base leading-snug">{t(scheme.name)}</CardTitle>
                <CardDescription className="line-clamp-2">{t(scheme.description)}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                <div className="text-xs text-muted-foreground mb-1">{t("Maximum Subsidy")}</div>
                <div className="text-lg font-semibold text-primary mb-3">
                  {scheme.maxSubsidy > 0 ? formatCurrency(scheme.maxSubsidy) : t("Discounted rates")}
                </div>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href={`/schemes/${scheme.slug}`}>{t("Learn more & apply")}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
  );
}
