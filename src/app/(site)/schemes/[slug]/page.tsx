import { getI18n } from "@/lib/i18n-server";
import { getScheme } from "@/lib/mock-data";
import { SchemeDetail } from "./scheme-detail";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const scheme = getScheme((await params).slug);
  const { t } = await getI18n();
  // A scheme from the editor is only in this browser, so the server does not know its name.
  return { title: t(scheme?.name ?? "Schemes"), robots: scheme ? undefined : { index: false } };
}

export default async function SchemeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return <SchemeDetail slug={(await params).slug} />;
}
