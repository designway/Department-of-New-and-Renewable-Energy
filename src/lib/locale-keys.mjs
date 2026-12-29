// All texts that the public website shows. Run "node src/lib/locale-keys.mjs" to see the texts without a translation.
import { readFileSync, readdirSync } from "node:fs";
import { seedTypes } from "./clearance.ts";
import { grievanceCategories } from "./grievance.ts";
import { faqs, notifications, schemes } from "./mock-data.ts";

const src = new URL("../", import.meta.url);
const files = readdirSync(src, { recursive: true }).filter((f) => /^(app\/\(site\)|components)\/.*\.tsx$/.test(f));
// Texts in t("…"), t(x ? "…" : "…") and in the small lists of the pages (label, title, name, t, d, kind, text).
const patterns = [
  /\bt\(\s*"((?:[^"\\]|\\.)*)"/g,
  /\bt\([^()"]*\? "([^"]*)" : "[^"]*"\)/g,
  /\bt\([^()"]*\? "[^"]*" : "([^"]*)"\)/g,
  /\b(?:label|title|name|t|d|kind|text): "([^a-z"](?:[^"\\]|\\.)*)"/g,
  /^\s+"([A-Z][^"]*\.)",$/gm,
];
const inCode = files.flatMap((f) => {
  const code = readFileSync(new URL(f, src), "utf8");
  return /useT|useI18n|getI18n|translator/.test(code) ? patterns.flatMap((p) => [...code.matchAll(p)].map((m) => JSON.parse(`"${m[1]}"`))) : [];
});
const inData = [
  ...schemes.flatMap((s) => [s.name, s.shortName, s.category, s.status, s.description, ...s.eligibility, ...s.documentsRequired]),
  ...seedTypes.flatMap((c) => [c.name, c.description, c.section, ...c.documents, ...c.authorities.map((a) => a.name)]),
  ...notifications.flatMap((n) => [n.title, n.summary, n.type]),
  ...faqs.flatMap((f) => [f.category, f.q, f.a]),
  ...grievanceCategories,
];

export const keys = [...new Set([...inCode, ...inData])].filter((k) => /[A-Za-z]/.test(k));
export const readLocale = (code) => JSON.parse(readFileSync(new URL(`locales/${code}.json`, src), "utf8"));

if (process.argv[1] === import.meta.filename) {
  for (const code of ["kok", "mr"]) {
    const have = readLocale(code);
    const missing = keys.filter((k) => !have[k]);
    console.log(`${code}: ${missing.length} of ${keys.length} texts have no translation`);
    missing.forEach((k) => console.log(`  ${k}`));
  }
}
