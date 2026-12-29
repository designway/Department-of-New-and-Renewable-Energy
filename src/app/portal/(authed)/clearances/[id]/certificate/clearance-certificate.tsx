"use client";
import Link from "next/link";
import { Printer } from "lucide-react";
import { Emblem } from "@/components/emblem";
import { Button } from "@/components/ui/button";
import { ClearanceLoading } from "@/components/clearance-status";
import { certificateNo, hasCertificate, projectTitle } from "@/lib/clearance";
import { useClearances } from "@/lib/stores";
import type { User } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { RequestNotFound } from "../clearance-detail";

export function ClearanceCertificate({ id, user }: { id: string; user: User }) {
  const state = useClearances();
  if (!state) return <ClearanceLoading />;

  const request = state.requests.find((r) => r.id === id);
  if (!request || !hasCertificate(request) || (user.role === "applicant" && request.applicantId !== user.id)) {
    return <RequestNotFound />;
  }

  const cleared = request.items.filter((i) => i.status === "Cleared");
  const rejected = request.items.filter((i) => i.status === "Rejected");
  const issuedOn = request.items.map((i) => i.finalisedOn!).sort().at(-1)!;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
        <Button asChild variant="ghost" size="sm">
          <Link href={`/portal/clearances/${request.id}`}>Back to request</Link>
        </Button>
        <Button size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print or save as PDF
        </Button>
      </div>

      <article className="bg-white border-2 border-primary/30 p-6 md:p-10 print:border-0 print:p-0">
        <p className="mb-6 border border-destructive text-destructive text-center text-sm font-semibold py-1.5">
          SPECIMEN: prototype output, not a valid clearance
        </p>
        <header className="text-center border-b pb-6 mb-6">
          <Emblem className="h-16 w-16 mx-auto mb-3" />
          <div className="text-sm">Government of Goa</div>
          <div className="font-semibold">Department of New and Renewable Energy</div>
          <h1 className="text-2xl font-semibold mt-4">Consolidated Clearance Certificate</h1>
        </header>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm mb-6">
          {[
            ["Certificate number", certificateNo(request)],
            ["Date of issue", formatDate(issuedOn)],
            ["Issued to", request.applicantName],
            ["Request number", request.id],
            ["Project", projectTitle(request.project)],
            ["Address", `${request.project.location}, ${request.project.taluka} taluka`],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>

        <p className="text-sm mb-4">The Department grants these clearances for the project shown above:</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th scope="col" className="p-2.5 border font-medium">Clearance</th>
                <th scope="col" className="p-2.5 border font-medium">Number and date</th>
                <th scope="col" className="p-2.5 border font-medium">Concurrence</th>
              </tr>
            </thead>
            <tbody>
              {cleared.map((i) => (
                <tr key={i.id} className="align-top break-inside-avoid">
                  <td className="p-2.5 border">
                    <div className="font-medium">{i.type.name}</div>
                    <div className="text-xs text-muted-foreground">DNRE {i.type.section}</div>
                  </td>
                  <td className="p-2.5 border">
                    <div className="font-mono text-xs">{i.clearanceNo}</div>
                    <div className="text-xs mt-0.5">{formatDate(i.finalisedOn!)}</div>
                  </td>
                  <td className="p-2.5 border">
                    {i.referrals.filter((r) => r.outcome === "Concurred").map((r) => (
                      <div key={r.ref}>
                        {r.authority.name}
                        <div className="font-mono text-xs text-muted-foreground">{r.ref}</div>
                      </div>
                    ))}
                    {i.type.authorities.length === 0 && "Not necessary"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rejected.length > 0 && (
          <p className="text-sm mt-4">Not granted: {rejected.map((i) => i.type.name).join(", ")}.</p>
        )}

        <footer className="mt-10 flex justify-end text-sm break-inside-avoid">
          <div className="w-64 border border-dashed p-4 text-center">
            <div className="text-xs text-muted-foreground mb-2">Digital signature (eSign or DSC) goes here</div>
            <div className="font-medium">Director</div>
            <div className="text-xs">Department of New and Renewable Energy</div>
          </div>
        </footer>
      </article>
    </div>
  );
}
