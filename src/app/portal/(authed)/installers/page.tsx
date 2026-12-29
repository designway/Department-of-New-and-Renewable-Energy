import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { InstallerList } from "./installer-list";
import { InstallerProfile } from "./installer-profile";

export const metadata = { title: "Installer Empanelment" };

export default async function InstallersPage() {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return user.role === "installer" ? <InstallerProfile user={user} /> : <InstallerList user={user} />;
}
