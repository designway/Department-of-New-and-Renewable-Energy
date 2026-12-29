"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { DocActions } from "@/components/doc-actions";
import { SaveDraftButton } from "@/components/drafts";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ClearanceLoading } from "@/components/clearance-status";
import { UploadList } from "@/components/upload-list";
import { TalukaField, TextField } from "@/components/wizard-fields";
import { WizardSteps } from "@/components/wizard-steps";
import { createRequest, nextSeq, projectTitle } from "@/lib/clearance";
import { removeDraft, saveDraft, type Draft } from "@/lib/drafts";
import { newId } from "@/lib/files";
import { updateClearances, useClearances, useDrafts } from "@/lib/stores";
import type { User } from "@/lib/mock-data";
import { cn, formatCurrency } from "@/lib/utils";

const steps = ["Choose clearances", "Applicant & project", "Documents", "Review & submit"];
type Form = Record<"applicantName" | "email" | "mobile" | "name" | "capacity" | "location" | "taluka" | "consumerNo", string>;
type Data = { selected: string[]; form: Form };

export function ClearanceWizard({ draftId, ...props }: { user: User; initialTypes: string[]; draftId?: string }) {
  const drafts = useDrafts();
  if (!drafts) return <ClearanceLoading />;
  const draft = drafts.find((d) => d.id === draftId && d.userId === props.user.id && d.kind === "clearances") as Draft<Data> | undefined;
  return <Wizard {...props} draft={draft} />;
}

function Wizard({ user, initialTypes, draft }: { user: User; initialTypes: string[]; draft?: Draft<Data> }) {
  const state = useClearances();
  const [draftId] = useState(draft?.id ?? newId());
  const [step, setStep] = useState(draft?.step ?? 0);
  const [selected, setSelected] = useState(draft?.data.selected ?? initialTypes);
  const [form, setForm] = useState<Form>(draft?.data.form ?? {
    applicantName: user.name,
    email: user.email,
    mobile: user.phone ?? "",
    name: "",
    capacity: "",
    location: "",
    taluka: "",
    consumerNo: "",
  });
  const [files, setFiles] = useState(draft?.files ?? {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Move focus to the new step, so keyboard and screen reader users know that the content changed.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heading.current?.focus();
    window.scrollTo({ top: 0 });
  }, [step, submittedId]);

  if (!state) return <ClearanceLoading />;

  const available = state.types.filter((t) => t.active);
  const chosen = available.filter((t) => selected.includes(t.id));
  const documents = [...new Set(chosen.flatMap((t) => t.documents))];
  const totalFee = chosen.reduce((sum, t) => sum + t.fee, 0);

  if (submittedId) {
    return (
      <Card className="max-w-2xl mx-auto text-center">
        <CardContent className="p-6 md:p-10">
          <div className="h-16 w-16 mx-auto rounded-full bg-emerald/10 text-emerald flex items-center justify-center mb-4">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold mb-2 outline-none">Request submitted</h1>
          <p className="text-muted-foreground mb-6">
            Your request number is <span className="font-mono font-semibold text-foreground">{submittedId}</span>. Each
            clearance is now with its DNRE section.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild><Link href={`/portal/clearances/${submittedId}`}>Track this request</Link></Button>
            <Button asChild variant="outline"><Link href="/portal/clearances">All requests</Link></Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const save = (at = step) =>
    saveDraft({
      id: draftId,
      userId: user.id,
      kind: "clearances",
      title: form.name ? projectTitle(form) : chosen.map((t) => t.name).join(", ") || "Clearance request",
      progress: `Step ${at + 1} of ${steps.length}`,
      step: at,
      files,
      data: { selected, form },
    });
  const go = (to: number) => {
    save(to);
    setStep(to);
  };

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 0 && chosen.length === 0) {
      setErrors({ types: "Select at least one clearance." });
      return;
    }
    setErrors({});
    if (step < steps.length - 1) {
      go(step + 1);
      return;
    }
    // The list of documents can change after the user saved the draft.
    if (documents.some((d) => !files[d])) return setStep(2);
    const { applicantName, email, mobile, ...project } = form;
    updateClearances((s) => {
      const request = createRequest(
        {
          types: chosen,
          applicantName,
          contact: `${email} • ${mobile}`,
          project,
          documents: Object.fromEntries(documents.map((d) => [d, files[d]])),
        },
        nextSeq(s.requests),
        { ...user, name: applicantName }
      );
      setSubmittedId(request.id);
      return { ...s, requests: [request, ...s.requests] };
    });
    removeDraft(draftId);
    window.history.replaceState(null, "", window.location.pathname);
  };

  const field = (id: keyof Form, label: string, props: Partial<React.ComponentProps<typeof TextField>> = {}) => (
    <TextField id={id} label={label} value={form[id]} onValue={(v) => setForm((p) => ({ ...p, [id]: v }))} {...props} />
  );

  return (
    <form onSubmit={next} aria-labelledby="wizard-title">
      <div className="mb-6">
        <div className="text-xs text-muted-foreground mb-2">
          <Link href="/portal/clearances" className="hover:underline">Clearances</Link> / New
        </div>
        <h1 id="wizard-title" className="text-2xl font-semibold tracking-tight">New clearance request</h1>
      </div>

      <WizardSteps steps={steps} step={step} />

      <Card>
        <CardContent className="p-4 md:p-6 min-h-[360px]">
          <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold mb-1 outline-none">{steps[step]}</h2>

          {step === 0 && (
            <fieldset aria-describedby={errors.types ? "types-error" : undefined}>
              <legend className="text-sm text-muted-foreground mb-5">
                Select all the clearances that this project needs.
              </legend>
              <div className="grid sm:grid-cols-2 gap-3">
                {available.map((t) => {
                  const checked = selected.includes(t.id);
                  return (
                    <label
                      key={t.id}
                      className={cn(
                        "flex gap-3 p-4 rounded-lg border-2 cursor-pointer transition focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
                        checked ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setErrors({});
                          setSelected((p) => (checked ? p.filter((id) => id !== t.id) : [...p, t.id]));
                        }}
                        className="mt-1 h-4 w-4 shrink-0 accent-primary outline-none"
                      />
                      <span>
                        <span className="block font-medium leading-snug">{t.name}</span>
                        <span className="block text-xs text-muted-foreground mt-1">{t.description}</span>
                        <span className="block text-xs font-medium mt-2">
                          {t.slaDays} days • {t.fee ? formatCurrency(t.fee) : "No fee"}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.types && (
                <p id="types-error" role="alert" className="text-sm text-destructive mt-4">{errors.types}</p>
              )}
            </fieldset>
          )}

          {step === 1 && (
            <>
              <p className="text-sm text-muted-foreground mb-5">
                Give these details once. They apply to {chosen.length === 1 ? "the clearance" : `the ${chosen.length} clearances`} that you selected.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {field("applicantName", "Applicant name", { autoComplete: "name" })}
                {field("email", "Email", { type: "email", autoComplete: "email" })}
                {field("mobile", "Mobile number", { type: "tel", autoComplete: "tel" })}
                {field("consumerNo", "Electricity consumer number", { required: false, inputMode: "numeric" })}
                {field("name", "Project type", { placeholder: "Example: Rooftop solar system" })}
                {field("capacity", "Capacity", { placeholder: "Example: 5 kW" })}
                {field("location", "Project address")}
                <TalukaField value={form.taluka} onValue={(v) => setForm((p) => ({ ...p, taluka: v }))} />
              </div>
            </>
          )}

          {step === 2 && (
            <UploadList
              documents={documents}
              files={files}
              onChange={setFiles}
              help={(d) => `For: ${chosen.filter((t) => t.documents.includes(d)).map((t) => t.name).join(", ")}`}
            />
          )}

          {step === 3 && (
            <>
              <p className="text-sm text-muted-foreground mb-5">Check the information before you submit the request.</p>
              <h3 className="text-sm font-semibold mb-2">Clearances and routing</h3>
              <ul className="rounded-lg border divide-y mb-6">
                {chosen.map((t) => (
                  <li key={t.id} className="p-3 text-sm flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <div className="min-w-0">
                      <div className="font-medium">{t.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {[`DNRE ${t.section}`, ...t.authorities.map((a) => a.name), ...(t.directorApproval ? ["Director, DNRE"] : [])].join(" → ")}
                      </div>
                    </div>
                    <div className="text-xs tabular-nums">
                      {t.slaDays} days • {t.fee ? formatCurrency(t.fee) : "No fee"}
                    </div>
                  </li>
                ))}
                <li className="p-3 text-sm flex justify-between font-semibold">
                  <span>Total fee</span>
                  <span className="tabular-nums">{formatCurrency(totalFee)}</span>
                </li>
              </ul>
              <h3 className="text-sm font-semibold mb-2">Applicant and project</h3>
              <dl className="rounded-lg border divide-y">
                {[
                  ["Applicant", form.applicantName],
                  ["Email / mobile", `${form.email} • ${form.mobile}`],
                  ["Project", projectTitle(form)],
                  ["Address", `${form.location}, ${form.taluka} taluka`],
                  ["Consumer number", form.consumerNo || "Not given"],
                ].map(([k, v]) => (
                  <div key={k} className="grid sm:grid-cols-3 gap-x-4 p-3 text-sm">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="sm:col-span-2 font-medium break-words">{v}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="text-sm font-semibold mt-6 mb-2">Documents</h3>
              <ul className="rounded-lg border divide-y">
                {documents.map((d) => (
                  <li key={d} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm font-medium">
                    {d} <DocActions name={d} file={files[d]} />
                  </li>
                ))}
              </ul>
              {totalFee > 0 && (
                <p className="text-xs text-muted-foreground mt-3">
                  The payment gateway is not connected in this prototype. No fee is collected.
                </p>
              )}
              <label className="flex items-start gap-2.5 mt-5 text-sm">
                <input type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 accent-primary" />
                <span>
                  I declare that this information is true. I agree that DNRE can send it to the departments shown above
                  to process this request.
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
          <SaveDraftButton onSave={save} disabled={chosen.length === 0} />
          <Button type="submit">
            {step === steps.length - 1 ? "Submit request" : <>Next <ArrowRight className="h-4 w-4" /></>}
          </Button>
        </div>
      </div>
    </form>
  );
}
