import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { SanctionList } from "./sanction-list";

export const metadata = { title: "Sanctions & Disbursement" };

export default async function SanctionsPage() {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return <SanctionList user={user} />;
}
