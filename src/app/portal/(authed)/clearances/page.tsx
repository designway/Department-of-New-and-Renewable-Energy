import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { RequestList } from "./request-list";
import { ClearanceQueue } from "./clearance-queue";

export const metadata = { title: "Single Window Clearance" };

export default async function ClearancesPage() {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return user.role === "applicant" ? <RequestList userId={user.id} /> : <ClearanceQueue role={user.role} />;
}
