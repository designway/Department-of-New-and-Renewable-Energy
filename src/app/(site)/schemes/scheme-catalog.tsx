"use client";
import Link from "next/link";
import { ArrowRight, BatteryCharging, Leaf, Lightbulb, Sun, Wind } from "lucide-react";
import { useI18n } from "@/components/lang-provider";
import { ListFilter } from "@/components/list-filter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { matches } from "@/lib/search";
import { useSchemes } from "@/lib/stores";
import { formatCurrency } from "@/lib/utils";

const categoryIcon: Record<string, React.ReactNode> = {
  Solar: <Sun className="h-5 w-5" />,
  Wind: <Wind className="h-5 w-5" />,
  Biogas: <Leaf className="h-5 w-5" />,
  EV: <BatteryCharging className="h-5 w-5" />,
  "Energy Efficiency": <Lightbulb className="h-5 w-5" />,
};

const statusVariant = {
  Active: "success",
  Upcoming: "warning",
  Closed: "muted",
} as const;

export function SchemeCatalog({ q, category, status }: { q: string; category: string; status: string }) {
  const { t, date } = useI18n();
  const schemes = useSchemes();
  const list = schemes.filter(
    (s) =>
      (!category || s.category === category) &&
      (!status || s.status === status) &&
      matches(q, ...[s.name, s.description, s.category, ...s.eligibility, ...s.documentsRequired].flatMap((x) => [x, t(x)]))
  );

  return (
    <>
      <section className="border-b bg-muted/30">
        <div className="container py-12">
          <div className="text-xs text-muted-foreground mb-2">
            <Link href="/" className="hover:underline">{t("Home")}</Link> / {t("Schemes")}
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">{t("Subsidy Schemes")}</h1>
          <p className="text-muted-foreground mt-3 max-w-3xl">
            {t("Explore renewable energy subsidy schemes offered by the Department of New and Renewable Energy, Government of Goa. Click any scheme to view eligibility, documents, and apply online.")}
          </p>
        </div>
      </section>

      <section className="container py-10">
        <ListFilter
          t={t}
          action="/schemes"
          query={q}
          hint={t("Scheme name, document or benefit")}
          count={list.length}
          filters={[
            { name: "category", label: t("Category"), value: category, options: [...new Set(schemes.map((s) => s.category))] },
            { name: "status", label: t("Status"), value: status, options: Object.keys(statusVariant) },
          ]}
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((scheme) => (
            <Card key={scheme.id} className="flex flex-col hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                    {categoryIcon[scheme.category]}
                  </div>
                  <Badge variant={statusVariant[scheme.status]}>{t(scheme.status)}</Badge>
                </div>
                <CardTitle className="text-base leading-snug">{t(scheme.name)}</CardTitle>
                <CardDescription className="line-clamp-2">{t(scheme.description)}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto space-y-3">
                <div className="flex justify-between text-sm">
                  <div>
                    <div className="text-xs text-muted-foreground">{t("Max subsidy")}</div>
                    <div className="font-semibold">
                      {scheme.maxSubsidy > 0 ? formatCurrency(scheme.maxSubsidy) : "—"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">{t("Launched")}</div>
                    <div className="font-medium">{date(scheme.launchedOn)}</div>
                  </div>
                </div>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href={`/schemes/${scheme.slug}`}>
                    {t("View details")} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
