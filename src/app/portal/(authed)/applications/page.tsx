import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { param, type SearchParams } from "@/lib/search";
import { ApplicationList } from "./application-list";

export const metadata = { title: "Applications" };

export default async function ApplicationsPage({ searchParams }: { searchParams: SearchParams }) {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  return <ApplicationList user={user} q={param((await searchParams).q)} />;
}
