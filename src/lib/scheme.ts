// Rules of the scheme editor.
import type { Scheme } from "./mock-data";

export const schemeCategories: Scheme["category"][] = ["Solar", "Wind", "Biogas", "EV", "Energy Efficiency"];
export const schemeStatuses: Scheme["status"][] = ["Active", "Upcoming", "Closed"];

export type SchemeInput = Omit<Scheme, "id" | "slug" | "beneficiaries" | "totalDisbursed" | "log">;

/** One item for each line, without empty and double lines. */
export const toLines = (text: string) => [...new Set(text.split("\n").map((l) => l.trim()).filter(Boolean))];

const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Adds a scheme (no id) or changes it. The address of a scheme never changes, so that links to it continue to work. */
export function saveScheme(all: Scheme[], id: string | undefined, input: SchemeInput, actor: string, now = new Date()): Scheme[] {
  const old = all.find((s) => s.id === id);
  if (id && !old) throw new Error("This scheme does not exist.");
  if (!input.name.trim() || !input.shortName.trim() || !input.description.trim()) throw new Error("Enter the name, the short name and the description.");
  if (!(input.maxSubsidy >= 0)) throw new Error("Enter the maximum subsidy. Use 0 if there is no fixed amount.");
  if (!input.eligibility.length || !input.documentsRequired.length) throw new Error("Enter at least one eligibility rule and one document.");
  const slug = old?.slug ?? slugOf(input.name);
  if (!slug) throw new Error("The name must contain letters or numbers.");
  if (all.some((s) => s !== old && (s.slug === slug || s.name.toLowerCase() === input.name.trim().toLowerCase()))) {
    throw new Error("A scheme with this name exists. Use a different name.");
  }
  const changed = old && (Object.keys(input) as (keyof SchemeInput)[]).filter((k) => JSON.stringify(old[k]) !== JSON.stringify(input[k]));
  if (changed?.length === 0) return all;
  const labels: Record<keyof SchemeInput, string> = {
    name: "name", shortName: "short name", category: "category", description: "description", maxSubsidy: "maximum subsidy",
    eligibility: "eligibility", documentsRequired: "documents", launchedOn: "start date", status: "status",
  };
  const entry = { at: now.toISOString(), actor, action: changed ? `Changed: ${changed.map((k) => labels[k]).join(", ")}` : "Scheme added" };
  const next: Scheme = {
    ...(old ?? { id: `sch-${slug}`, slug, beneficiaries: 0, totalDisbursed: 0 }),
    ...input,
    log: [...(old?.log ?? []), entry],
  };
  return old ? all.map((s) => (s === old ? next : s)) : [...all, next];
}
