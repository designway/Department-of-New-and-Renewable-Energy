import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HeroScene } from "@/components/hero-scene";
import { DocActions } from "@/components/doc-actions";
import { notifications } from "@/lib/mock-data";
import { getI18n } from "@/lib/i18n-server";
import { FeaturedSchemes, StatsBar } from "./home-schemes";

export default async function Home() {
  const { t, date, month } = await getI18n();
  const latestNews = notifications.slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden gov-gradient text-white">
        <div className="absolute inset-0 opacity-10">
          <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        <div className="container relative z-10 pt-12 pb-4 md:pt-16 xl:py-24">
          {/* The text stays clear of the scene, also with the largest text size. */}
          <div className="max-w-3xl xl:max-w-[min(48rem,62%)]">
            <Badge variant="warning" className="rise bg-saffron text-white border-0 mb-4">
              {t("Integrated Web Portal • Prototype")}
            </Badge>
            <h1 className="rise text-3xl md:text-5xl font-bold leading-tight mb-4">
              {t("Powering Goa's clean energy future — one application at a time.")}
            </h1>
            <p className="rise [--i:1] text-base md:text-lg text-white/90 mb-6 max-w-2xl">
              {t("A single-window platform for citizens, institutions, and officers to access renewable energy schemes, apply for subsidies, and track disbursements transparently.")}
            </p>
            <div className="rise [--i:2] flex flex-wrap gap-3">
              <Button asChild size="lg" variant="saffron" className="group">
                <Link href="/schemes">
                  {t("Browse Schemes")} <ArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20 hover:text-white">
                <Link href="/portal">{t("Apply for Subsidy")}</Link>
              </Button>
            </div>
          </div>
        </div>
        <HeroScene pauseLabel={t("Pause the animation")} />
      </section>

      <StatsBar />
      <FeaturedSchemes />

      {/* Single Window Clearance */}
      <section className="container pb-16">
        <div className="reveal rounded-xl border border-primary/30 bg-primary/5 p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1">
            <h2 className="text-2xl font-semibold tracking-tight">{t("Single Window Clearance")}</h2>
            <p className="text-muted-foreground mt-1 max-w-2xl">
              {t("Apply once for net-metering, grid connectivity and other project approvals. Track every office on one page.")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/clearances">{t("See clearances")} <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/portal?next=${encodeURIComponent("/portal/clearances")}`}>{t("Track my request")}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Notifications + How it works */}
      <section className="bg-muted/40 border-y">
        <div className="container py-16 grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-3">
            <div className="flex items-end justify-between mb-6">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">{t("Latest Notifications")}</h2>
                <p className="text-muted-foreground text-sm mt-1">{t("Circulars, tenders, and announcements.")}</p>
              </div>
              <Button asChild variant="link" size="sm">
                <Link href="/notifications">{t("See all")}</Link>
              </Button>
            </div>
            <div className="space-y-3">
              {latestNews.map((n) => (
                <Card key={n.id} className="reveal hover:shadow-sm transition-shadow">
                  <CardContent className="p-4 flex flex-wrap items-start gap-x-4 gap-y-2">
                    <div className="hidden sm:block text-center w-14 shrink-0 pt-1">
                      <div className="text-xs text-muted-foreground">
                        {month(n.date)}
                      </div>
                      <div className="text-xl font-semibold tabular-nums leading-none">
                        {new Date(n.date).getDate()}
                      </div>
                    </div>
                    <div className="flex-1 basis-56 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-[10px]">{t(n.type)}</Badge>
                        <span className="text-xs text-muted-foreground sm:hidden">{date(n.date)}</span>
                      </div>
                      <div className="font-medium leading-snug mb-1">{t(n.title)}</div>
                      <p className="text-sm text-muted-foreground line-clamp-1">{t(n.summary)}</p>
                    </div>
                    <DocActions name={t(n.title)} url={`/notifications/${n.id}/pdf`} />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-2xl font-semibold tracking-tight mb-6">{t("How to Apply")}</h2>
            <ol className="space-y-5">
              {[
                { n: "1", t: "Choose a scheme", d: "Browse schemes and review eligibility and required documents." },
                { n: "2", t: "Register / log in", d: "Use Aadhaar or email to log in to the citizen portal." },
                { n: "3", t: "Submit application", d: "Fill the form, upload documents, and submit online." },
                { n: "4", t: "Track & receive", d: "Track status in real time. Subsidy is disbursed via DBT on sanction." },
              ].map((s, i, all) => (
                <li key={s.n} className="relative flex gap-4">
                  {i < all.length - 1 && <span className="step-line absolute left-[1.0625rem] top-10 -bottom-4 w-0.5 rounded bg-primary/35" />}
                  <div className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold shrink-0">
                    {s.n}
                  </div>
                  <div>
                    <div className="font-medium">{t(s.t)}</div>
                    <div className="text-sm text-muted-foreground">{t(s.d)}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container py-16">
        <div className="reveal rounded-xl border bg-card p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="flex-1">
            <h3 className="text-2xl font-semibold mb-2">{t("Ready to switch to renewable energy?")}</h3>
            <p className="text-muted-foreground">
              {t("Apply online in minutes. Track every step. Receive subsidy directly to your bank account.")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/portal">{t("Go to Portal")}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/contact">{t("Get Help")}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
