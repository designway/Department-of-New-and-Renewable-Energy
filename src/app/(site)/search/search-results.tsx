"use client";
import Link from "next/link";
import { useT } from "@/components/lang-provider";
import { ListFilter } from "@/components/list-filter";
import { Badge } from "@/components/ui/badge";
import { seedTypes } from "@/lib/clearance";
import { faqs, notifications } from "@/lib/mock-data";
import { matches } from "@/lib/search";
import { useSchemes } from "@/lib/stores";

type Entry = { kind: string; title: string; text: string; href: string };

// ponytail: a scan of the sample data. Use the search index of the CMS when the content is in a database.
const otherEntries: Entry[] = [
  ...seedTypes.map((c) => ({ kind: "Clearances", title: c.name, text: c.description, href: "/clearances" })),
  ...notifications.map((n) => ({
    kind: n.type,
    title: n.title,
    text: n.summary,
    href: `/notifications?q=${encodeURIComponent(n.title)}`,
  })),
  ...faqs.map((f) => ({ kind: "FAQs", title: f.q, text: f.a, href: `/faqs?q=${encodeURIComponent(f.q)}` })),
  {
    kind: "Page",
    title: "About Us",
    text: "The nodal department for promotion, implementation, and monitoring of renewable energy programmes in the state of Goa.",
    href: "/about",
  },
  { kind: "Page", title: "Contact Us", text: "Reach out to the Department via phone, email, or visit us at our office.", href: "/contact" },
  { kind: "Page", title: "Submit a grievance", text: "See the status of a grievance", href: "/contact#grievance" },
];

export function SearchResults({ q }: { q: string }) {
  const t = useT();
  const schemes = useSchemes().map((s): Entry => ({ kind: "Schemes", title: s.name, text: s.description, href: `/schemes/${s.slug}` }));
  const entries = [...schemes, ...otherEntries];
  const found = q ? entries.filter((e) => matches(q, e.kind, t(e.kind), e.title, t(e.title), e.text, t(e.text))) : [];

  return (
    <section className="container py-10 max-w-4xl">
      <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-6">{t("Search the website")}</h1>
      <ListFilter
        t={t}
        action="/search"
        query={q}
        hint={t("Schemes, clearances, notifications and FAQs")}
        count={q ? found.length : undefined}
      />
      {q && found.length === 0 && <p>{t("Try a different or shorter word.")}</p>}
      <ul className="divide-y">
        {found.map((e) => (
          <li key={e.kind + e.title} className="py-4">
            <Badge variant="outline" className="text-[10px] mb-1.5">{t(e.kind)}</Badge>
            <h2 className="font-medium">
              <Link href={e.href} className="text-primary underline-offset-4 hover:underline">{t(e.title)}</Link>
            </h2>
            <p className="text-sm text-muted-foreground mt-1">{t(e.text)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
