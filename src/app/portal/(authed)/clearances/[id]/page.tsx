import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ClearanceDetail } from "./clearance-detail";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: (await params).id };
}

export default async function ClearanceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return <ClearanceDetail id={(await params).id} user={user} />;
}
