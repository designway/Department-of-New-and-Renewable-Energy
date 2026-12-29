import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { InspectionList } from "./inspection-list";

export const metadata = { title: "Site Inspections" };

export default async function InspectionsPage() {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return <InspectionList user={user} />;
}
