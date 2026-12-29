import Link from "next/link";
import { Button } from "@/components/ui/button";

export function NotAvailable({ what, back }: { what: string; back: string }) {
  return (
    <div className="text-center py-16">
      <h1 className="text-xl font-semibold mb-2">{what} not found</h1>
      <p className="text-sm text-muted-foreground mb-5">It does not exist, or you do not have access to it.</p>
      <Button asChild variant="outline"><Link href={back}>Back to the list</Link></Button>
    </div>
  );
}
