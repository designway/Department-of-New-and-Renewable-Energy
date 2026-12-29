import Link from "next/link";
import { GrievanceForm, GrievanceStatus } from "@/components/grievance-form";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { getI18n } from "@/lib/i18n-server";

export const generateMetadata = async () => ({ title: (await getI18n()).t("Contact") });

export default async function ContactPage() {
  const { t } = await getI18n();
  return (
    <>
      <section className="border-b bg-muted/30">
        <div className="container py-12">
          <div className="text-xs text-muted-foreground mb-2">
            <Link href="/" className="hover:underline">{t("Home")}</Link> / {t("Contact")}
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">{t("Contact Us")}</h1>
          <p className="text-muted-foreground mt-3 max-w-3xl">
            {t("Reach out to the Department via phone, email, or visit us at our office.")}
          </p>
        </div>
      </section>

      <section className="container py-10 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <GrievanceForm />
          <GrievanceStatus />
        </div>

        <aside className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex gap-3 mb-1">
                <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">{t("Office")}</div>
                  <div className="text-sm text-muted-foreground">
                    {t("Shri. Sohan A. Uskaikar, Director")}<br />
                    {t("5th Floor, GIDC Building, Next to Passport Office, Patto, Panaji — Goa 403001")}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex gap-3 mb-1">
                <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">{t("Phone")}</div>
                  <div className="text-sm text-muted-foreground">
                    0832-2419420<br />
                    {t("Helpline: 1800-XXX-XXXX (Toll free)")}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex gap-3 mb-1">
                <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">{t("Email")}</div>
                  <div className="text-sm text-muted-foreground">
                    dir-nre.goa@gov.in<br />
                    helpdesk@dnre.goa.gov.in
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex gap-3 mb-1">
                <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">{t("Office Hours")}</div>
                  <div className="text-sm text-muted-foreground">
                    {t("Mon - Fri: 10:00 AM – 5:00 PM")}<br />
                    {t("Closed on public holidays")}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </section>
    </>
  );
}
