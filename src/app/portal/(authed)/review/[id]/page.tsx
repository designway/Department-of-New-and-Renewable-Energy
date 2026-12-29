import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ReviewDetail } from "./review-detail";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: (await params).id };
}

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return <ReviewDetail id={(await params).id} user={user} />;
}
