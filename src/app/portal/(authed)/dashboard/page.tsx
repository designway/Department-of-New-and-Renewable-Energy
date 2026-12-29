import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ClearanceOverview } from "./clearance-summary";
import { AdminDashboard, ApplicantHome, OfficerDashboard } from "./role-views";

export const metadata = { title: "Home" };

export default async function DashboardPage() {
  const { role, user } = await getSession();
  if (!role || !user) redirect("/portal");

  if (role === "installer") redirect("/portal/inspections");
  if (role === "applicant") return <ApplicantHome userId={user.id} name={user.name} />;

  return (
    <>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {role === "officer" && "Applications awaiting your review and action."}
            {role === "admin" && "Department-wide performance and utilisation."}
          </p>
        </div>
      </div>

      {role === "officer" && <OfficerDashboard />}
      {role === "admin" && <AdminDashboard />}
      <ClearanceOverview role={role} />
    </>
  );
}
