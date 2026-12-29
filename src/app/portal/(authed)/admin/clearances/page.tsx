import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ClearanceTypeMaster } from "./clearance-type-master";

export const metadata = { title: "Clearance Types (Admin)" };

export default async function ClearanceTypesPage() {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return <ClearanceTypeMaster admin={user.name} />;
}
