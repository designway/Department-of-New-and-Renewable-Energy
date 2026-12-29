"use client";
import Link from "next/link";
import { Building2, Clock, FileText, IndianRupee, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { seedTypes } from "@/lib/clearance";
import { useT } from "@/components/lang-provider";
import { useClearances } from "@/lib/stores";
import { formatCurrency } from "@/lib/utils";

/** Public list of clearances. It shows the changes that an administrator makes in the type master. */
export function ClearanceCatalog() {
  const t = useT();
  const types = (useClearances()?.types ?? seedTypes).filter((c) => c.active);

  return (
    <div className="grid md:grid-cols-2 gap-5">
      {types.map((c) => (
        <Card key={c.id} className="flex flex-col">
          <CardHeader>
            <CardTitle className="leading-snug">{t(c.name)}</CardTitle>
            <CardDescription>{t(c.description)}</CardDescription>
          </CardHeader>
          <CardContent className="mt-auto space-y-4 text-sm">
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> {t("Indicative time")}
                </dt>
                <dd className="font-semibold mt-0.5">{t("{n} days", { n: c.slaDays })}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <IndianRupee className="h-3.5 w-3.5" /> {t("Fee")}
                </dt>
                <dd className="font-semibold mt-0.5">{c.fee ? formatCurrency(c.fee) : t("No fee")}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" /> {t("Offices that check the request")}
                </dt>
                <dd className="mt-0.5">{[`DNRE ${t(c.section)}`, ...c.authorities.map((a) => t(a.name))].join(", ")}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" /> {t("Documents required")}
                </dt>
                <dd>
                  <ul className="mt-1 list-disc pl-5 space-y-0.5">
                    {c.documents.map((d) => (
                      <li key={d}>{t(d)}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href={`/portal?next=${encodeURIComponent(`/portal/clearances/new?type=${c.id}`)}`}>
                {t("Apply")}<span className="sr-only">: {t(c.name)}</span> <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
