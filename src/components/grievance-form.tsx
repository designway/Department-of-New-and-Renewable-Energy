"use client";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/components/lang-provider";
import { nextSeq } from "@/lib/clearance";
import { findGrievance, grievanceCategories, type Grievance } from "@/lib/grievance";
import { updateGrievances, useGrievances } from "@/lib/stores";

const heading = "text-xl font-semibold tracking-tight";

export function GrievanceForm() {
  const t = useT();
  const [sent, setSent] = useState("");
  const done = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const now = new Date();
    updateGrievances((list) => {
      const id = `GRV-${now.getFullYear()}-${String(nextSeq(list)).padStart(4, "0")}`;
      setSent(id);
      return [
        {
          id,
          name: text("name"),
          phone: text("phone"),
          email: text("email"),
          category: text("category"),
          reference: text("reference"),
          message: text("message"),
          submittedOn: now.toISOString(),
        },
        ...list,
      ];
    });
  };

  if (sent) {
    return (
      <Card id="grievance">
        <CardContent className="p-6 space-y-3">
          <CheckCircle2 className="h-8 w-8 text-emerald" />
          <h2 ref={done} tabIndex={-1} className={`${heading} outline-none`}>{t("We received your grievance")}</h2>
          <p>{t("Your grievance number is")} <strong className="font-mono">{sent}</strong></p>
          <p className="text-sm text-muted-foreground">
            {t("Keep this number. Use it with your mobile number to see the reply from the Department.")}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => setSent("")}>{t("Send another grievance")}</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card id="grievance" className="scroll-mt-36">
      <CardHeader>
        <h2 id="grievance-title" className={heading}>{t("Submit a grievance")}</h2>
        <p className="text-sm text-muted-foreground">
          {t("This is a prototype. Do not enter real personal details. The form saves the data in this browser only.")}
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} aria-labelledby="grievance-title" className="grid sm:grid-cols-2 gap-5">
          <div>
            <Label htmlFor="g-name">{t("Full name")} *</Label>
            <Input id="g-name" name="name" required maxLength={100} pattern=".*\S.*" autoComplete="name" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="g-phone">{t("Mobile number (10 digits)")} *</Label>
            <Input id="g-phone" name="phone" type="tel" required pattern="[6-9][0-9]{9}" title={t("Mobile number (10 digits)")} autoComplete="tel-national" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="g-email">{t("Email (optional)")}</Label>
            <Input id="g-email" name="email" type="email" autoComplete="email" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="g-category">{t("Subject")} *</Label>
            <select
              id="g-category"
              name="category"
              required
              defaultValue=""
              className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="" disabled>{t("Choose a subject")}</option>
              {grievanceCategories.map((c) => <option key={c} value={c}>{t(c)}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="g-reference">{t("Application or clearance number (optional)")}</Label>
            <Input id="g-reference" name="reference" maxLength={40} autoCapitalize="characters" spellCheck={false} className="mt-1.5" />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="g-message">{t("Description of the problem")} *</Label>
            <Textarea id="g-message" name="message" required maxLength={2000} rows={5} className="mt-1.5" />
          </div>
          <label className="sm:col-span-2 flex items-start gap-2.5 text-sm">
            <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-primary shrink-0" />
            {t("I agree that the Department uses these details to answer my grievance.")} *
          </label>
          <div className="sm:col-span-2">
            <Button type="submit" size="lg">{t("Send grievance")}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function GrievanceStatus() {
  const t = useT();
  const list = useGrievances();
  const [asked, setAsked] = useState<{ id: string; phone: string } | null>(null);
  const found: Grievance | undefined = asked && list ? findGrievance(list, asked.id, asked.phone) : undefined;

  return (
    <Card>
      <CardHeader>
        <h2 id="status-title" className={heading}>{t("See the status of a grievance")}</h2>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          aria-labelledby="status-title"
          className="grid gap-4 sm:grid-cols-[1fr,1fr,auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            setAsked({ id: String(data.get("id")), phone: String(data.get("phone")) });
          }}
        >
          <div>
            <Label htmlFor="s-id">{t("Grievance number")}</Label>
            <Input id="s-id" name="id" required placeholder={`GRV-${new Date().getFullYear()}-0001`} autoCapitalize="characters" spellCheck={false} className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="s-phone">{t("Mobile number")}</Label>
            <Input id="s-phone" name="phone" type="tel" required autoComplete="tel-national" className="mt-1.5" />
          </div>
          <Button type="submit" variant="outline">{t("See status")}</Button>
        </form>
        <div role="status">
          {found && (
            <div className="rounded-md border p-4 space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono">{found.id}</span>
                <Badge variant={found.reply ? "success" : "warning"}>{t(found.reply ? "Closed" : "Under review")}</Badge>
              </div>
              <p className="text-muted-foreground">{found.message}</p>
              {found.reply && <p><strong>{t("Reply from the Department")}:</strong> {found.reply.text}</p>}
            </div>
          )}
          {asked && !found && (
            <p className="text-sm text-destructive">{t("There is no grievance with this number and mobile number.")}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
