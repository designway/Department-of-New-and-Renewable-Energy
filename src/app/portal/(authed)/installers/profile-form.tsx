"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { workCategories, type Installer } from "@/lib/field-work";

type Profile = Pick<Installer, "name" | "contact" | "phone" | "email" | "area" | "categories">;

const fields = [
  { name: "name", label: "Name of the firm", autoComplete: "organization" },
  { name: "contact", label: "Contact person", autoComplete: "name" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "area", label: "Area of work", autoComplete: "off" },
] as const;

export function ProfileForm({ profile, submitLabel, onSave }: { profile?: Profile; submitLabel: string; onSave: (p: Profile) => void }) {
  const [error, setError] = useState("");
  return (
    <form
      className="grid sm:grid-cols-2 gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const values = Object.fromEntries(fields.map((f) => [f.name, String(data.get(f.name)).trim()])) as Omit<Profile, "categories">;
        const categories = data.getAll("categories").map(String);
        if (Object.values(values).some((v) => !v)) return setError("Fill in all the fields.");
        if (categories.length === 0) return setError("Choose at least one type of work.");
        setError("");
        onSave({ ...values, categories });
      }}
    >
      {fields.map((f) => (
        <div key={f.name} className={f.name === "name" ? "sm:col-span-2" : ""}>
          <Label htmlFor={`p-${f.name}`}>{f.label}</Label>
          <Input
            id={`p-${f.name}`}
            name={f.name}
            type={"type" in f ? f.type : "text"}
            autoComplete={f.autoComplete}
            required
            maxLength={100}
            defaultValue={profile?.[f.name]}
            className="mt-1.5"
          />
        </div>
      ))}
      <fieldset>
        <legend className="text-sm font-medium">Type of work</legend>
        <div className="flex flex-wrap gap-4 mt-3 text-sm">
          {workCategories.map((c) => (
            <label key={c} className="flex items-center gap-2">
              <input type="checkbox" name="categories" value={c} defaultChecked={profile?.categories.includes(c)} className="h-4 w-4 accent-primary" />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
        <Button type="submit">{submitLabel}</Button>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
    </form>
  );
}
