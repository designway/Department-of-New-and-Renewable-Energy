import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { notifications, type Notification } from "@/lib/mock-data";
import { ListFilter } from "@/components/list-filter";
import { matches, param, type SearchParams } from "@/lib/search";
import { DocActions } from "@/components/doc-actions";
import { notificationPdf } from "@/lib/documents";
import { makePdf } from "@/lib/pdf";
import { Calendar } from "lucide-react";
import { getI18n } from "@/lib/i18n-server";

export const generateMetadata = async () => ({ title: (await getI18n()).t("Notifications & Circulars") });

const typeVariant = {
  Circular: "default",
  Notification: "secondary",
  Tender: "warning",
  "Press Release": "success",
} as const;

const pdfSize = (n: Notification) => Math.ceil(makePdf(notificationPdf(n)).length / 1024);

export default async function NotificationsPage({ searchParams }: { searchParams: SearchParams }) {
  const { t, date, month } = await getI18n();
  const params = await searchParams;
  const [q, type, year] = [param(params.q), param(params.type), param(params.year)];
  const list = notifications
    .filter(
      (n) =>
        (!type || n.type === type) &&
        (!year || n.date.startsWith(year)) &&
        matches(q, n.title, t(n.title), n.summary, t(n.summary))
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <section className="border-b bg-muted/30">
        <div className="container py-12">
          <div className="text-xs text-muted-foreground mb-2">
            <Link href="/" className="hover:underline">{t("Home")}</Link> / {t("Notifications")}
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">{t("Notifications & Circulars")}</h1>
          <p className="text-muted-foreground mt-3 max-w-3xl">
            {t("Official notifications, circulars, tenders, and press releases issued by the Department.")}
          </p>
        </div>
      </section>

      <section className="container py-10">
        <ListFilter
          t={t}
          action="/notifications"
          query={q}
          hint={t("Title or subject")}
          count={list.length}
          filters={[
            { name: "type", label: t("Type"), value: type, options: Object.keys(typeVariant) },
            { name: "year", label: t("Year"), value: year, options: [...new Set(notifications.map((n) => n.date.slice(0, 4)))] },
          ]}
        />

        <div className="space-y-3">
          {list.map((n) => (
            <Card key={n.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-5 flex flex-wrap items-start gap-x-4 gap-y-3">
                <div className="hidden sm:block text-center w-14 shrink-0 pt-1">
                  <div className="text-xs text-muted-foreground">
                    {month(n.date)}
                  </div>
                  <div className="text-xl font-semibold tabular-nums leading-none">
                    {new Date(n.date).getDate()}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">{new Date(n.date).getFullYear()}</div>
                </div>
                <div className="flex-1 basis-60 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={typeVariant[n.type]}>{t(n.type)}</Badge>
                    <span className="text-xs text-muted-foreground sm:hidden flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {date(n.date)}
                    </span>
                  </div>
                  <div className="font-medium leading-snug mb-1">{t(n.title)}</div>
                  <p className="text-sm text-muted-foreground">{t(n.summary)}</p>
                </div>
                <div className="shrink-0">
                  <DocActions name={t(n.title)} url={`/notifications/${n.id}/pdf`} />
                  <div className="text-xs text-muted-foreground mt-1">PDF, {pdfSize(n)} KB</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
