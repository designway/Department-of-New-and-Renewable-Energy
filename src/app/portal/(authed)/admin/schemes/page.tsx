import { param, type SearchParams } from "@/lib/search";
import { SchemeList } from "./scheme-list";

export const metadata = { title: "Schemes (Admin)" };

export default async function AdminSchemesPage({ searchParams }: { searchParams: SearchParams }) {
  return <SchemeList q={param((await searchParams).q)} />;
}
