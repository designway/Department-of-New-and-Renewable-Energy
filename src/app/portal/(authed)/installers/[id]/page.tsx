import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { InstallerProfile } from "../installer-profile";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: (await params).id };
}

export default async function InstallerPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return <InstallerProfile id={(await params).id} user={user} />;
}
