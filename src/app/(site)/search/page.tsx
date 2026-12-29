import { getI18n } from "@/lib/i18n-server";
import { param, type SearchParams } from "@/lib/search";
import { SearchResults } from "./search-results";

export const generateMetadata = async () => ({ title: (await getI18n()).t("Search") });

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  return <SearchResults q={param((await searchParams).q)} />;
}
