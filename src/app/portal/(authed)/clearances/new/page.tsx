import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { param, type SearchParams } from "@/lib/search";
import { ClearanceWizard } from "./clearance-wizard";

export const metadata = { title: "New Clearance Request" };

export default async function NewClearancePage({ searchParams }: { searchParams: SearchParams }) {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  const { type, draft } = await searchParams;
  return <ClearanceWizard key={param(draft)} user={user} initialTypes={[type ?? []].flat()} draftId={param(draft)} />;
}
