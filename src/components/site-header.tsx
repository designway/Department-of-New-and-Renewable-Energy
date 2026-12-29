import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Emblem } from "@/components/emblem";
import { HeaderLeaders } from "@/components/header-leaders";
import { MobileNavDrawer } from "@/components/mobile-nav-drawer";
import { Search, UserCircle, Home, Info, FileText, Bell, HelpCircle, Mail, LogIn, Sparkles, ClipboardCheck } from "lucide-react";
import { getI18n } from "@/lib/i18n-server";

const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/schemes", label: "Schemes" },
  { href: "/clearances", label: "Clearances" },
  { href: "/notifications", label: "Notifications" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
];

const mobileNav = [
  { href: "/", label: "Home", icon: <Home className="h-4 w-4" /> },
  { href: "/about", label: "About", icon: <Info className="h-4 w-4" /> },
  { href: "/schemes", label: "Schemes", icon: <FileText className="h-4 w-4" /> },
  { href: "/clearances", label: "Clearances", icon: <ClipboardCheck className="h-4 w-4" /> },
  { href: "/notifications", label: "Notifications", icon: <Bell className="h-4 w-4" /> },
  { href: "/faqs", label: "FAQs", icon: <HelpCircle className="h-4 w-4" /> },
  { href: "/contact", label: "Contact", icon: <Mail className="h-4 w-4" /> },
  { href: "/search", label: "Search", icon: <Search className="h-4 w-4" /> },
  { href: "/portal", label: "Citizen Login", icon: <LogIn className="h-4 w-4" /> },
  { href: "/schemes", label: "Apply Now", icon: <Sparkles className="h-4 w-4" /> },
];

export async function SiteHeader() {
  const { t } = await getI18n();
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-16 md:h-20 items-center gap-3 md:gap-4">
        <Link href="/" className="flex items-center gap-2 md:gap-3 min-w-0">
          <Emblem className="h-10 w-10 md:h-12 md:w-12 shrink-0" />
          <div className="min-w-0 leading-tight">
            <div className="text-[10px] md:text-xs text-muted-foreground">{t("Government of Goa")}</div>
            <div className="text-[13px] sm:text-sm md:text-base font-semibold">
              {t("Department of New and Renewable Energy")}
            </div>
            <div lang="hi" className="text-[10px] md:text-xs text-muted-foreground hidden md:block">
              नवीन एवं नवीकरणीय ऊर्जा विभाग
            </div>
          </div>
        </Link>

        <HeaderLeaders className="ml-auto" />

        <div className="ml-auto md:hidden">
          <MobileNavDrawer items={mobileNav.map((i) => ({ ...i, label: t(i.label) }))} title={t("Department of New and Renewable Energy")} />
        </div>
      </div>

      <nav className="border-t hidden md:block">
        <div className="container flex min-h-11 flex-wrap items-center gap-1 text-sm">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-2 lg:px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground font-medium"
            >
              {t(item.label)}
            </Link>
          ))}

          <div className="ml-auto flex items-center gap-2">
            <Link href="/search" className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-accent" aria-label={t("Search")}>
              <Search className="h-4 w-4" />
            </Link>
            <Button asChild variant="outline" size="sm">
              <Link href="/portal" aria-label={t("Citizen Login")}>
                <UserCircle className="h-4 w-4" />
                <span className="hidden lg:inline">{t("Citizen Login")}</span>
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/schemes">{t("Apply Now")}</Link>
            </Button>
          </div>
        </div>
      </nav>
    </header>
  );
}
