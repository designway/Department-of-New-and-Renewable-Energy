"use client";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, IndianRupee, Users } from "lucide-react";
import { ClearanceLoading } from "@/components/clearance-status";
import { useI18n } from "@/components/lang-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReady } from "@/lib/browser-store";
import { useSchemes } from "@/lib/stores";
import { formatCurrency } from "@/lib/utils";

export function SchemeDetail({ slug }: { slug: string }) {
  const { t, date } = useI18n();
  const ready = useReady();
  const scheme = useSchemes().find((s) => s.slug === slug);
  if (!scheme) {
    return ready ? (
      <div className="container py-16 text-center">
        <h1 className="text-xl font-semibold mb-5">{t("Scheme not found")}</h1>
        <Button asChild variant="outline"><Link href="/schemes">{t("View all")}</Link></Button>
      </div>
    ) : (
      <ClearanceLoading />
    );
  }

  return (
    <>
      <section className="border-b bg-muted/30">
        <div className="container py-10">
          <div className="text-xs text-muted-foreground mb-3">
            <Link href="/" className="hover:underline">{t("Home")}</Link> /{" "}
            <Link href="/schemes" className="hover:underline">{t("Schemes")}</Link> / {t(scheme.shortName)}
          </div>
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <Badge variant="outline">{t(scheme.category)}</Badge>
            <Badge variant={scheme.status === "Active" ? "success" : scheme.status === "Upcoming" ? "warning" : "muted"}>
              {t(scheme.status)}
            </Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight max-w-4xl">{t(scheme.name)}</h1>
          <p className="text-muted-foreground mt-3 max-w-3xl">{t(scheme.description)}</p>
        </div>
      </section>

      <section className="container py-10 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("Eligibility Criteria")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {scheme.eligibility.map((e) => (
                  <li key={e} className="flex gap-3 text-sm">
                    <CheckCircle2 className="h-5 w-5 text-emerald shrink-0 mt-0.5" />
                    <span>{t(e)}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("Documents Required")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {scheme.documentsRequired.map((d) => (
                  <li key={d} className="flex gap-3 text-sm">
                    <FileText className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span>{t(d)}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("Application Process")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4 text-sm">
                {[
                  "Register or log in to the citizen portal with your Aadhaar / email.",
                  "Start a new application under this scheme and fill applicant details.",
                  "Upload scanned copies of all required documents (max 5 MB each, PDF/JPG).",
                  "Submit the application — an acknowledgement number will be issued.",
                  "Application is routed through verification, site inspection, and scrutiny.",
                  "On approval, a sanction order is generated and subsidy is disbursed via DBT.",
                ].map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold shrink-0">
                      {i + 1}
                    </div>
                    <span className="text-muted-foreground pt-0.5">{t(step)}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-6">
              <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">{t("Maximum Subsidy")}</div>
              <div className="text-3xl font-bold text-primary mb-4">
                {scheme.maxSubsidy > 0 ? formatCurrency(scheme.maxSubsidy) : "—"}
              </div>
              {scheme.status === "Active" ? (
                <>
                  <Button asChild size="lg" className="w-full">
                    <Link href={`/portal?next=${encodeURIComponent(`/portal/applications/new?scheme=${scheme.slug}`)}`}>
                      {t("Apply Now")} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <p className="text-xs text-muted-foreground mt-3 text-center">
                    {t("Login required to submit application")}
                  </p>
                </>
              ) : (
                <p className="text-sm">{t("This scheme does not accept applications now.")}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{t("Scheme Statistics")}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">{t("Beneficiaries")}</div>
                  <div className="font-semibold">{scheme.beneficiaries.toLocaleString("en-IN")}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <IndianRupee className="h-5 w-5 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">{t("Disbursed so far")}</div>
                  <div className="font-semibold">{formatCurrency(scheme.totalDisbursed)}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">{t("Launched")}</div>
                  <div className="font-semibold">{date(scheme.launchedOn)}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </section>
    </>
  );
}
