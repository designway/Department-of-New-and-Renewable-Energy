import Link from "next/link";
import { ArrowRight, Info, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClearanceCatalog } from "@/components/clearance-catalog";
import { getI18n } from "@/lib/i18n-server";

export const generateMetadata = async () => ({ title: (await getI18n()).t("Single Window Clearance") });

const steps = [
  { t: "Choose the clearances", d: "Select one or more clearances for the same project." },
  { t: "Give the details once", d: "Your applicant details, project details and documents apply to all of them." },
  { t: "We route the request", d: "DNRE sends each clearance to the correct section and to other departments when necessary." },
  { t: "Download one certificate", d: "Track each clearance on one page. Download the certificate when all decisions are complete." },
];

export default async function ClearancesPage() {
  const { t } = await getI18n();
  return (
    <>
      <section className="border-b bg-muted/30">
        <div className="container py-12">
          <div className="text-xs text-muted-foreground mb-2">
            <Link href="/" className="hover:underline">{t("Home")}</Link> / {t("Single Window Clearance")}
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">{t("Single Window Clearance")}</h1>
          <p className="text-muted-foreground mt-3 max-w-3xl">
            {t("Apply for the approvals that your renewable energy project needs in one request. You do not have to visit each office separately.")}
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Button asChild size="lg">
              <Link href={`/portal?next=${encodeURIComponent("/portal/clearances/new")}`}>
                {t("Apply for clearance")} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={`/portal?next=${encodeURIComponent("/portal/clearances")}`}>
                <Search className="h-4 w-4" /> {t("Track my request")}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container py-10">
        <h2 className="text-2xl font-semibold tracking-tight mb-6">{t("How it works")}</h2>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <li key={s.t} className="flex gap-4">
              <div className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold shrink-0">
                {i + 1}
              </div>
              <div>
                <h3 className="font-medium">{t(s.t)}</h3>
                <p className="text-sm text-muted-foreground mt-0.5">{t(s.d)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="container pb-16">
        <h2 className="text-2xl font-semibold tracking-tight">{t("Clearances covered")}</h2>
        <p className="flex items-start gap-2 text-sm text-muted-foreground mt-2 mb-6">
          <Info className="h-4 w-4 mt-0.5 shrink-0" />
          {t("Sample data for this prototype. The Department will confirm the clearances, fees and timelines.")}
        </p>
        <ClearanceCatalog />
      </section>
    </>
  );
}
