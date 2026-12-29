import Link from "next/link";
import { Emblem } from "@/components/emblem";
import { Mail, MapPin, Phone } from "lucide-react";
import { getI18n } from "@/lib/i18n-server";

export async function SiteFooter() {
  const { lang, t, date } = await getI18n();
  return (
    <footer className="mt-auto border-t bg-muted/40">
      <div className="h-1 gov-stripe" />
      <div className="container py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="flex items-center gap-3 mb-3">
            <Emblem className="h-10 w-10" />
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] text-muted-foreground">{t("Government of Goa")}</div>
              <div className="text-sm font-semibold">{t("Department of New and Renewable Energy")}</div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {t("Promoting clean and sustainable energy solutions across the state of Goa through innovative schemes, subsidies, and policy interventions.")}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">{t("Quick Links")}</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/about" className="hover:text-foreground">{t("About Us")}</Link></li>
            <li><Link href="/schemes" className="hover:text-foreground">{t("Schemes")}</Link></li>
            <li><Link href="/clearances" className="hover:text-foreground">{t("Single Window Clearance")}</Link></li>
            <li><Link href="/notifications" className="hover:text-foreground">{t("Notifications")}</Link></li>
            <li><Link href="/faqs" className="hover:text-foreground">{t("FAQs")}</Link></li>
            <li><Link href="/contact#grievance" className="hover:text-foreground">{t("Submit a grievance")}</Link></li>
            <li><Link href="/contact" className="hover:text-foreground">{t("Contact Us")}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">{t("Policies")}</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="#" className="hover:text-foreground">{t("Terms & Conditions")}</a></li>
            <li><a href="#" className="hover:text-foreground">{t("Privacy Policy")}</a></li>
            <li><a href="#" className="hover:text-foreground">{t("Accessibility (GIGW)")}</a></li>
            <li><a href="#" className="hover:text-foreground">{t("RTI")}</a></li>
            <li><a href="#" className="hover:text-foreground">{t("Sitemap")}</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">{t("Contact")}</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{t("5th Floor, GIDC Building, Next to Passport Office, Patto, Panaji — Goa 403001")}</span>
            </li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" /> 0832-2419420</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 mt-0.5 shrink-0" /> <span className="min-w-0 [overflow-wrap:anywhere]">helpdesk@dnre.goa.gov.in</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t">
        {lang !== "en" && (
          <p className="container pt-4 text-xs text-muted-foreground">
            {t("This translation is a draft. If the text is different, the English text applies.")}
          </p>
        )}
        <div className="container py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <div>© {new Date().getFullYear()} {t("Department of New and Renewable Energy, Government of Goa. All rights reserved.")}</div>
          <div>{t("Last updated:")} {date(new Date().toISOString())}</div>
        </div>
      </div>
    </footer>
  );
}
