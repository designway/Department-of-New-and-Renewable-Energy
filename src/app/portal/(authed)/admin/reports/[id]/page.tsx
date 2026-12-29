import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { reports } from "@/lib/reports";
import { ReportView } from "./report-view";

export const metadata = { title: "Report" };

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await getSession();
  if (!Object.hasOwn(reports, id) || !user) notFound();
  return <ReportView id={id} user={user.name} />;
}
