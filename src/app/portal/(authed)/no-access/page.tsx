import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "No access" };

export default function NoAccessPage() {
  return (
    <div className="text-center py-16">
      <Lock className="h-8 w-8 mx-auto text-muted-foreground mb-4" />
      <h1 className="text-xl font-semibold mb-2">You do not have access to this page</h1>
      <p className="text-sm text-muted-foreground mb-5">Your role does not include this workspace.</p>
      <Button asChild variant="outline"><Link href="/portal/dashboard">Back to dashboard</Link></Button>
    </div>
  );
}
