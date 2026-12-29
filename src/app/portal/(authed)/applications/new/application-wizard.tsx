"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { ClearanceLoading } from "@/components/clearance-status";
import { DocActions } from "@/components/doc-actions";
import { SaveDraftButton } from "@/components/drafts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UploadList } from "@/components/upload-list";
import { TalukaField, TextField } from "@/components/wizard-fields";
import { WizardSteps } from "@/components/wizard-steps";
import { createApplication } from "@/lib/application";
import { removeDraft, saveDraft, type Draft } from "@/lib/drafts";
import { canWork } from "@/lib/field-work";
import { newId } from "@/lib/files";
import type { User } from "@/lib/mock-data";
import { updateApplications, useApplications, useDrafts, useFieldWork, useSchemes } from "@/lib/stores";
import { cn, formatCurrency } from "@/lib/utils";

const steps = ["Choose scheme", "Applicant details", "Installation details", "Documents", "Review & submit"];
const DOCUMENTS = 3;
const emptyForm = {
  email: "", mobile: "", address: "", consumerNo: "", bank: "", capacity: "", location: "", taluka: "", vendor: "", cost: "", amount: "", notes: "",
};
type Form = typeof emptyForm;
type Data = { schemeId: string; form: Form };

export function ApplicationWizard({ user, schemeSlug, draftId }: { user: User; schemeSlug: string; draftId: string }) {
  const drafts = useDrafts();
  const schemes = useSchemes();
  if (!drafts) return <ClearanceLoading />;
  const draft = drafts.find((d) => d.id === draftId && d.userId === user.id && d.kind === "applications") as Draft<Data> | undefined;
  return <Wizard user={user} draft={draft} initialScheme={schemes.find((s) => s.slug === schemeSlug)?.id ?? ""} />;
}

function Wizard({ user, draft, initialScheme }: { user: User; draft?: Draft<Data>; initialScheme: string }) {
  const applications = useApplications();
  const available = useSchemes().filter((s) => s.status === "Active");
  const field = useFieldWork();
  const [draftId] = useState(draft?.id ?? newId());
  const [step, setStep] = useState(draft?.step ?? 0);
  const [schemeId, setSchemeId] = useState(draft?.data.schemeId ?? initialScheme);
  const [form, setForm] = useState<Form>(draft?.data.form ?? { ...emptyForm, email: user.email, mobile: user.phone ?? "" });
  const [files, setFiles] = useState(draft?.files ?? {});
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const scheme = available.find((s) => s.id === schemeId);

  // Move focus to the new step, so keyboard and screen reader users know that the content changed.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heading.current?.focus();
    window.scrollTo({ top: 0 });
  }, [step, submittedId]);

  if (submittedId) {
    return (
      <Card className="max-w-2xl mx-auto text-center">
        <CardContent className="p-6 md:p-10">
          <div className="h-16 w-16 mx-auto rounded-full bg-emerald/10 text-emerald flex items-center justify-center mb-4">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold mb-2 outline-none">Application submitted</h1>
          <p className="text-muted-foreground mb-6">
            Your acknowledgement number is <span className="font-mono font-semibold text-foreground">{submittedId}</span>. DNRE now checks your documents.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild><Link href={`/portal/applications/${submittedId}`}>Track this application</Link></Button>
            <Button asChild variant="outline"><Link href="/portal/applications">My applications</Link></Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const set = (key: keyof Form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const input = (id: keyof Form, label: string, props: Partial<React.ComponentProps<typeof TextField>> = {}) => (
    <TextField id={id} label={label} value={form[id]} onValue={set(id)} {...props} />
  );
  const save = (at = step) =>
    saveDraft({
      id: draftId,
      userId: user.id,
      kind: "applications",
      title: scheme?.name ?? "Subsidy application",
      progress: `Step ${at + 1} of ${steps.length}`,
      step: at,
      files,
      data: { schemeId, form } satisfies Data,
    });
  const go = (to: number) => {
    setError("");
    save(to);
    setStep(to);
  };

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    // The Department can close a scheme after the user saved the draft.
    if (!scheme) {
      setStep(0);
      return setError("Choose a scheme.");
    }
    if (step < steps.length - 1) return go(step + 1);
    try {
      const application = createApplication(
        applications,
        scheme,
        {
          amount: Number(form.amount),
          location: form.location,
          taluka: form.taluka,
          capacity: form.capacity,
          details: {
            "Email / mobile": `${form.email} • ${form.mobile}`,
            "Postal address": form.address,
            "Electricity consumer number": form.consumerNo,
            "Bank account": `XXXX${form.bank}`,
            Installer: form.vendor,
            "Estimated cost": form.cost && formatCurrency(Number(form.cost)),
            Notes: form.notes,
          },
          files,
        },
        user
      );
      updateApplications((all) => [application, ...all]);
      removeDraft(draftId);
      window.history.replaceState(null, "", window.location.pathname);
      setSubmittedId(application.id);
    } catch (problem) {
      setStep(DOCUMENTS);
      setError((problem as Error).message);
    }
  };

  return (
    <form onSubmit={next} aria-labelledby="wizard-title">
      <div className="mb-6">
        <div className="text-xs text-muted-foreground mb-2">
          <Link href="/portal/applications" className="hover:underline">Applications</Link> / New
        </div>
        <h1 id="wizard-title" className="text-2xl font-semibold tracking-tight">New subsidy application</h1>
      </div>

      <WizardSteps steps={steps} step={step} />

      <Card>
        <CardContent className="p-4 md:p-6 min-h-[360px]">
          <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold mb-1 outline-none">{steps[step]}</h2>
          {error && <p role="alert" className="text-sm text-destructive mb-4">{error}</p>}

          {step === 0 && (
            <fieldset>
              <legend className="text-sm text-muted-foreground mb-5">Select the scheme for your application.</legend>
              <div className="grid sm:grid-cols-2 gap-3">
                {available.map((s) => (
                  <label
                    key={s.id}
                    className={cn(
                      "flex gap-3 p-4 rounded-lg border-2 cursor-pointer transition focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
                      schemeId === s.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                    )}
                  >
                    <input
                      type="radio"
                      name="scheme"
                      required
                      checked={schemeId === s.id}
                      onChange={() => {
                        setError("");
                        setSchemeId(s.id);
                      }}
                      className="mt-1 h-4 w-4 shrink-0 accent-primary outline-none"
                    />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="font-medium leading-snug">{s.shortName}</span>
                        <Badge variant="secondary">{s.category}</Badge>
                      </span>
                      <span className="text-xs text-muted-foreground line-clamp-2">{s.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {step === 1 && (
            <>
              <p className="text-sm text-muted-foreground mb-5">Your name comes from your profile. Check the other details.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <TextField id="name" label="Full name" value={user.name} onValue={() => {}} readOnly className="mt-1.5 bg-muted" />
                {user.aadhaar && <TextField id="aadhaar" label="Aadhaar number" value={user.aadhaar} onValue={() => {}} readOnly className="mt-1.5 bg-muted" />}
                {input("email", "Email", { type: "email", autoComplete: "email" })}
                {input("mobile", "Mobile number", { type: "tel", autoComplete: "tel" })}
                <div className="sm:col-span-2">{input("address", "Postal address", { autoComplete: "street-address" })}</div>
                {input("consumerNo", "Electricity consumer number", { required: false, inputMode: "numeric" })}
                {input("bank", "Last 4 digits of the bank account", { inputMode: "numeric", pattern: "[0-9]{4}", maxLength: 4, title: "Enter 4 digits" })}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-sm text-muted-foreground mb-5">{scheme?.name}</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {input("capacity", "Capacity / size", { placeholder: "Example: 5 kW" })}
                {input("location", "Address of the installation")}
                <TalukaField value={form.taluka} onValue={set("taluka")} />
                {input("vendor", "Installer", { required: false, list: "installers" })}
                <datalist id="installers">
                  {field?.installers.filter((i) => canWork(i) && i.categories.includes(scheme?.category ?? "")).map((i) => <option key={i.id} value={i.name} />)}
                </datalist>
                {input("cost", "Estimated cost (₹)", { type: "number", min: 1, required: false })}
                <div>
                  {input("amount", "Subsidy claimed (₹)", { type: "number", min: 1, max: scheme?.maxSubsidy || undefined, "aria-describedby": "amount-help" })}
                  {!!scheme?.maxSubsidy && <p id="amount-help" className="text-xs text-muted-foreground mt-1.5">Maximum for this scheme: {formatCurrency(scheme.maxSubsidy)}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="notes">Notes <span className="font-normal text-muted-foreground">(optional)</span></Label>
                  <Textarea id="notes" className="mt-1.5" maxLength={1000} value={form.notes} onChange={(e) => set("notes")(e.target.value)} />
                </div>
              </div>
            </>
          )}

          {step === DOCUMENTS && scheme && <UploadList documents={scheme.documentsRequired} files={files} onChange={setFiles} />}

          {step === 4 && scheme && (
            <>
              <p className="text-sm text-muted-foreground mb-5">Check the information before you submit the application.</p>
              <dl className="rounded-lg border divide-y">
                {[
                  ["Scheme", scheme.name],
                  ["Applicant", user.name],
                  ["Email / mobile", `${form.email} • ${form.mobile}`],
                  ["Postal address", form.address],
                  ["Installation", `${form.capacity}, ${form.location}, ${form.taluka} taluka`],
                  ["Installer", form.vendor || "Not given"],
                  ["Subsidy claimed", formatCurrency(Number(form.amount))],
                ].map(([k, v]) => (
                  <div key={k} className="grid sm:grid-cols-3 gap-x-4 p-3 text-sm">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="sm:col-span-2 font-medium break-words">{v}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="text-sm font-semibold mt-6 mb-2">Documents</h3>
              <ul className="rounded-lg border divide-y">
                {scheme.documentsRequired.map((d) => (
                  <li key={d} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm font-medium">
                    {d} {files[d] ? <DocActions name={d} file={files[d]} /> : <span className="text-destructive">No file</span>}
                  </li>
                ))}
              </ul>
              <label className="flex items-start gap-2.5 mt-5 text-sm">
                <input type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 accent-primary" />
                <span>
                  I declare that this information is true. I understand that DNRE can reject the application and recover the
                  subsidy if the information is false.
                </span>
              </label>
            </>
          )}
        </CardContent>
      </Card>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="outline" onClick={() => go(step - 1)} disabled={step === 0}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <SaveDraftButton onSave={save} disabled={!scheme} />
          <Button type="submit">
            {step === steps.length - 1 ? "Submit application" : <>Next <ArrowRight className="h-4 w-4" /></>}
          </Button>
        </div>
      </div>
    </form>
  );
}
