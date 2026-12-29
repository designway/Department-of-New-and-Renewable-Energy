import { getI18n } from "@/lib/i18n-server";
import { param, type SearchParams } from "@/lib/search";
import { SchemeCatalog } from "./scheme-catalog";

export const generateMetadata = async () => ({ title: (await getI18n()).t("Schemes") });

export default async function SchemesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return <SchemeCatalog q={param(params.q)} category={param(params.category)} status={param(params.status)} />;
}
