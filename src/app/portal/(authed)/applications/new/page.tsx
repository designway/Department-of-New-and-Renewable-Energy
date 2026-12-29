import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { param, type SearchParams } from "@/lib/search";
import { ApplicationWizard } from "./application-wizard";

export const metadata = { title: "New Subsidy Application" };

export default async function NewApplicationPage({ searchParams }: { searchParams: SearchParams }) {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  const params = await searchParams;
  const [scheme, draft] = [param(params.scheme), param(params.draft)];
  return <ApplicationWizard key={draft} user={user} schemeSlug={scheme} draftId={draft} />;
}
