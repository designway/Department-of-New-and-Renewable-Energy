import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { GrievanceList } from "./grievance-list";

export const metadata = { title: "Grievances" };

export default async function GrievancesPage() {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return <GrievanceList officer={user.name} />;
}
