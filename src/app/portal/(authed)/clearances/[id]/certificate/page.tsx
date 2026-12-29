import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ClearanceCertificate } from "./clearance-certificate";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: `Clearance certificate ${(await params).id}` };
}

export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return <ClearanceCertificate id={(await params).id} user={user} />;
}
