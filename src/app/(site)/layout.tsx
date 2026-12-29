import { SiteTopbar } from "@/components/site-topbar";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LangProvider } from "@/components/lang-provider";
import { getI18n } from "@/lib/i18n-server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: {
      absolute: t("Department of New and Renewable Energy, Government of Goa"),
      template: `%s | ${t("Department of New and Renewable Energy, Goa")}`,
    },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { lang, messages } = await getI18n();
  return (
    <LangProvider lang={lang} messages={messages}>
    <div className="flex min-h-screen flex-col">
      <SiteTopbar />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
    </LangProvider>
  );
}
