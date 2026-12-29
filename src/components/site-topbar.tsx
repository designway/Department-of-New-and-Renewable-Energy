import Link from "next/link";
import { Phone, Mail, Accessibility, Contrast } from "lucide-react";
import { setHighContrast, setLanguage, setTextSize } from "@/app/(site)/actions";
import { textSizes } from "@/lib/display";
import { languages, translator, type Lang } from "@/lib/i18n";
import { getDisplay, getI18n } from "@/lib/i18n-server";
import { cn } from "@/lib/utils";

/** The portal is in English only, so it has no language buttons. */
export async function SiteTopbar({ portal = false }: { portal?: boolean }) {
  const site = await getI18n();
  const t = portal ? translator() : site.t;
  const { textSize, highContrast } = await getDisplay();
  const at = textSizes.indexOf(textSize);
  return (
    <div className="border-b bg-primary text-primary-foreground text-xs print:hidden">
      <div className="container flex min-h-9 items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="hidden lg:inline"><span lang="hi">भारत सरकार</span> | {t("Government of Goa")}</span>
        </div>
        <div className="flex flex-1 lg:flex-none flex-wrap items-center justify-between gap-x-2 sm:gap-x-4">
          {!portal && (
            <form className="flex items-center gap-1" aria-label={t("Language")}>
              {Object.entries(languages).map(([code, name]) => (
                <button
                  key={code}
                  lang={code}
                  formAction={setLanguage.bind(null, code as Lang)}
                  aria-pressed={site.lang === code}
                  className={cn("px-1.5 py-1 rounded hover:underline", site.lang === code && "bg-white/20 font-semibold")}
                >
                  {name}
                </button>
              ))}
            </form>
          )}
          <a href="tel:+918322419420" className="hidden md:flex items-center gap-1 hover:underline">
            <Phone className="h-3 w-3" /> 0832-2419420
          </a>
          <a href="mailto:helpdesk@dnre.goa.gov.in" className="hidden xl:flex items-center gap-1 hover:underline">
            <Mail className="h-3 w-3" /> helpdesk@dnre.goa.gov.in
          </a>
          <form className="flex items-center gap-1" aria-label={t("Text size and contrast")}>
            <span className="hidden sm:inline">{t("Text size:")}</span>
            {[
              { sign: "A-", name: t("Decrease text size"), size: textSizes[at - 1] },
              { sign: "A", name: t("Default text size"), size: 100 },
              { sign: "A+", name: t("Increase text size"), size: textSizes[at + 1] },
            ].map((b) => (
              <button
                key={b.sign}
                formAction={setTextSize.bind(null, b.size ?? textSize)}
                aria-label={b.name}
                aria-disabled={!b.size}
                className="min-w-6 px-1 py-1 rounded hover:underline aria-disabled:opacity-50"
              >
                {b.sign}
              </button>
            ))}
            <span role="status" className="sr-only">{textSize}%</span>
            <button
              formAction={setHighContrast.bind(null, !highContrast)}
              aria-label={t("High contrast")}
              title={t("High contrast")}
              aria-pressed={highContrast}
              className={cn("p-1.5 rounded", highContrast && "bg-white/20")}
            >
              <Contrast className="h-3.5 w-3.5" />
            </button>
          </form>
          <Link href="#main" className="flex items-center gap-1 hover:underline" aria-label={t("Skip to main content")}>
            <Accessibility className="h-3 w-3" /> <span className={portal ? "" : "hidden sm:inline"}>{t("Skip to main")}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
