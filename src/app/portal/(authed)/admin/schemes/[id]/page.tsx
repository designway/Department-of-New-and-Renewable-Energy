import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { SchemeEditor } from "./scheme-editor";

export const metadata = { title: "Scheme editor" };

/** The id is the address of the scheme, or "new". */
export default async function SchemeEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await getSession();
  if (!user) redirect("/portal");
  const { id } = await params;
  return <SchemeEditor key={id} slug={id === "new" ? undefined : id} actor={user.name} />;
}
