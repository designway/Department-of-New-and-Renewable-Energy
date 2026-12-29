import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ApplicationDetail } from "./application-detail";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: (await params).id };
}

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return <ApplicationDetail id={(await params).id} user={user} />;
}
