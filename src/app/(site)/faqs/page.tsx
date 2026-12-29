import Link from "next/link";
import { faqs } from "@/lib/mock-data";
import { Card, CardContent } from "@/components/ui/card";
import { HelpCircle } from "lucide-react";
import { ListFilter } from "@/components/list-filter";
import { matches, param, type SearchParams } from "@/lib/search";
import { getI18n } from "@/lib/i18n-server";

export const generateMetadata = async () => ({ title: (await getI18n()).t("FAQs") });

export default async function FaqsPage({ searchParams }: { searchParams: SearchParams }) {
  const { t } = await getI18n();
  const params = await searchParams;
  const [q, category] = [param(params.q), param(params.category)];
  const all = [...new Set(faqs.map((f) => f.category))];
  const list = faqs.filter((f) => (!category || f.category === category) && matches(q, f.q, t(f.q), f.a, t(f.a)));
  const categories = all.filter((c) => list.some((f) => f.category === c));

  return (
    <>
      <section className="border-b bg-muted/30">
        <div className="container py-12">
          <div className="text-xs text-muted-foreground mb-2">
            <Link href="/" className="hover:underline">{t("Home")}</Link> / {t("FAQs")}
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">{t("Frequently Asked Questions")}</h1>
          <p className="text-muted-foreground mt-3 max-w-3xl">
            {t("Find answers to common questions about DNRE schemes, applications, and processes.")}
          </p>
        </div>
      </section>

      <section className="container py-10 space-y-10">
        <ListFilter
          t={t}
          action="/faqs"
          query={q}
          hint={t("Word in the question or answer")}
          count={list.length}
          filters={[{ name: "category", label: t("Category"), value: category, options: all }]}
        />
        {categories.map((cat) => (
          <div key={cat}>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-primary" /> {t(cat)}
            </h2>
            <div className="space-y-3">
              {list
                .filter((f) => f.category === cat)
                .map((f, i) => (
                  <Card key={i}>
                    <CardContent className="p-5">
                      <div className="font-medium mb-2">{t(f.q)}</div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{t(f.a)}</p>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
