import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Database, Send, Key, FileCheck } from "lucide-react";

export const metadata = { title: "Settings (Admin)" };

export default function SettingsPage() {
  const integrations = [
    { name: "PFMS / DBT", icon: <Database className="h-5 w-5" />, note: "Subsidy payments and payment status" },
    { name: "SMS Gateway", icon: <Send className="h-5 w-5" />, note: "Status messages to applicants" },
    { name: "Email (SMTP)", icon: <Send className="h-5 w-5" />, note: "Email notifications" },
    { name: "DigiLocker", icon: <FileCheck className="h-5 w-5" />, note: "Document fetch with consent" },
    { name: "eSign (NSDL)", icon: <Key className="h-5 w-5" />, note: "Signing of sanction orders" },
  ];

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">System Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Configure integrations, security, and system-wide parameters.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Integrations</CardTitle>
            <CardDescription>Planned connections. This prototype does not connect to external systems.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {integrations.map((i) => (
              <div key={i.name} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-md border">
                <div className="flex flex-1 basis-40 items-center gap-3 min-w-0">
                  <div className="h-9 w-9 shrink-0 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                    {i.icon}
                  </div>
                  <div>
                    <div className="font-medium text-sm">{i.name}</div>
                    <div className="text-xs text-muted-foreground">{i.note}</div>
                  </div>
                </div>
                <Badge variant="muted" className="shrink-0">Not connected</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Security & Compliance</CardTitle>
            <CardDescription>Security settings and audit status.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-md border">
              <ShieldCheck className="h-5 w-5 text-muted-foreground shrink-0" />
              <div className="flex-1">
                <div className="text-sm font-medium">CERT-In audit</div>
                <div className="text-xs text-muted-foreground">Last audit: none. A CERT-In empanelled agency must audit the portal before go-live.</div>
              </div>
              <Badge variant="muted" className="shrink-0">Not started</Badge>
            </div>
            <div>
              <Label>Session timeout (minutes)</Label>
              <Input type="number" defaultValue={15} />
            </div>
            <div>
              <Label>Max document size (MB)</Label>
              <Input type="number" defaultValue={5} />
            </div>
            <div>
              <Label>Audit retention (years)</Label>
              <Input type="number" defaultValue={7} />
            </div>
            <Button>Save changes</Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Department details</CardTitle>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Department name</Label>
              <Input defaultValue="Department of New and Renewable Energy" />
            </div>
            <div>
              <Label>Helpdesk email</Label>
              <Input defaultValue="helpdesk@dnre.goa.gov.in" />
            </div>
            <div>
              <Label>Helpdesk phone</Label>
              <Input defaultValue="0832-2419420" />
            </div>
            <div>
              <Label>Financial year</Label>
              <Input defaultValue="2025-26" />
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
