import test from "node:test";
import assert from "node:assert/strict";
import { strFromU8, unzipSync } from "fflate";
import { canOpen } from "./access.ts";
import { canDecide, createApplication, currentStep, decide, replaceDocument } from "./application.ts";
import { seedState } from "./clearance.ts";
import { applyInspection, applyInstaller, canWork, checklist, docState, inspectorsFor, newInstaller, rating, seedFieldWork } from "./field-work.ts";
import { fileName, fileType } from "./files.ts";
import { byTaluka, districts, talukaShapes, talukas } from "./goa.ts";
import { findGrievance, seedGrievances } from "./grievance.ts";
import { keys, readLocale } from "./locale-keys.mjs";
import { applications, schemes } from "./mock-data.ts";
import { filterRows, reports, toCsv, toXlsx } from "./reports.ts";
import { hasPassword } from "./lock.ts";
import { makePdf } from "./pdf.ts";
import { saveScheme, toLines } from "./scheme.ts";
import { matches } from "./search.ts";

const officer = { id: "usr-201", name: "Officer", role: "officer" };
const inspector = { id: "usr-401", name: "Inspector", role: "installer" };
const other = { id: "usr-999", name: "Other", role: "installer" };

test("each role opens only its own pages", () => {
  assert.ok(canOpen("admin", "/portal/admin/reports/applications"));
  for (const role of ["applicant", "officer", "installer"]) assert.ok(!canOpen(role, "/portal/admin/settings"), role);
  assert.ok(canOpen("applicant", "/portal/applications/APP-1"));
  assert.ok(!canOpen("officer", "/portal/applications/new"), "the specific rule comes first");
  assert.ok(!canOpen("installer", "/portal/clearances/SWC-1"));
  assert.ok(!canOpen("admin", "/portal/adminx"), "a path that is not in the list is closed");
});

test("an inspection goes from assignment to a score for the installer", () => {
  let s = seedFieldWork();
  const [ev, pump] = s.inspections;
  const act = (id, action, actor) => (s = applyInspection(s, id, action, actor));
  const get = (id) => s.inspections.find((x) => x.id === id);

  assert.ok(!inspectorsFor(s, ev).some((i) => i.id === ev.installerId), "no inspection of own work");
  assert.throws(() => act(ev.id, { type: "assign", inspectorId: ev.installerId, dueOn: "2999-01-01" }, officer));
  assert.throws(() => act(ev.id, { type: "assign", inspectorId: inspectorsFor(s, ev)[0].id, dueOn: "2020-01-01" }, officer), /later date/);

  const report = {
    visitedOn: "2026-01-01",
    capacity: "5 HP",
    checks: Object.fromEntries(checklist.map((c) => [c, "Yes"])),
    score: 5,
    remarks: "",
    photos: [{ name: "a.jpg", takenAt: "2026-01-01" }],
  };
  assert.throws(() => act(pump.id, { type: "report", report }, other), /not assigned to you/);
  assert.throws(() => act(pump.id, { type: "report", report: { ...report, photos: [] } }, inspector), /photograph/);
  assert.throws(() => act(pump.id, { type: "report", report: { ...report, checks: { ...report.checks, [checklist[0]]: "No" } } }, inspector), /remarks/);
  act(pump.id, { type: "report", report }, inspector);
  assert.throws(() => act(pump.id, { type: "accept" }, inspector), "an inspector cannot accept a report");
  act(pump.id, { type: "return", note: "Photograph is not clear" }, officer);
  assert.equal(get(pump.id).status, "Assigned");
  act(pump.id, { type: "report", report }, inspector);
  const before = s.installers.find((i) => i.id === pump.installerId).scores.length;
  act(pump.id, { type: "accept" }, officer);
  assert.equal(s.installers.find((i) => i.id === pump.installerId).scores.length, before + 1);
  assert.equal(get(pump.id).log.length, 5);
});

test("documents control the empanelment", () => {
  let s = seedFieldWork();
  const [own, expired] = s.installers;
  assert.deepEqual(own.documents.map((d) => docState(d)), ["Valid", "Valid", "Expires soon"]);
  assert.equal(canWork(expired), false);
  assert.equal(rating(own), 4.3);
  const act = (id, action, actor) => (s = applyInstaller(s, id, action, actor));
  const doc = expired.documents[0].name;

  assert.throws(() => act(expired.id, { type: "renew", doc, file: "x.pdf", expiresOn: "2999-01-01" }, inspector), "not its own firm");
  act(expired.id, { type: "renew", doc, file: "x.pdf", expiresOn: "2999-01-01" }, officer);
  assert.equal(canWork(s.installers[1]), false, "a new copy has no effect before DNRE accepts it");
  act(expired.id, { type: "accept-renewal", doc }, officer);
  assert.equal(canWork(s.installers[1]), true);
  assert.throws(() => act(own.id, { type: "status", status: "Empanelled" }, inspector), /Only DNRE/);

  s = { ...s, installers: [...s.installers, newInstaller("EMP-X", { ...own, categories: ["Solar"] }, officer)] };
  assert.throws(() => act("EMP-X", { type: "status", status: "Empanelled" }, officer), /Accept all documents/);
});

test("search finds all words in any order", () => {
  assert.ok(matches("solar ROOFTOP", "Rooftop Solar Subsidy"));
  assert.ok(!matches("solar wind", "Rooftop Solar Subsidy"));
  assert.ok(matches("", "anything"));
  assert.ok(matches("सौर", "छतावरील सौर अनुदान"));
});

test("a grievance is visible only with the correct mobile number", () => {
  const list = seedGrievances();
  const { id } = list[1];
  assert.equal(findGrievance(list, ` ${id.toLowerCase()} `, "+91 98200 12345")?.id, id);
  assert.equal(findGrievance(list, id, "9820067891"), undefined);
  assert.equal(findGrievance([{ ...list[0], phone: "" }], list[0].id, ""), undefined);
});

const sources = () => ({ applications, schemes, clearances: seedState(), field: seedFieldWork() });
const noFilter = { text: "", from: "", to: "", selects: {} };

test("each report has one value for each column", () => {
  for (const [id, make] of Object.entries(reports)) {
    const r = make(sources());
    assert.ok(r.rows.length > 0, id);
    for (const g of [r, r.summary?.(r.rows)].filter(Boolean)) {
      for (const row of g.rows) {
        assert.equal(row.length, g.columns.length, id);
        row.forEach((v, i) => g.columns[i].kind === "date" && v && assert.match(v, /^\d{4}-\d\d-\d\d$/, id));
      }
    }
  }
});

test("the pendency report counts open, overdue and decided clearances", () => {
  const r = reports["clearance-pendency"](sources());
  const s = r.summary(r.rows);
  const total = (i) => s.rows.reduce((n, row) => n + row[i], 0);
  assert.equal(total(1), r.rows.length);
  assert.equal(total(2) + total(4), r.rows.length);
  assert.equal(total(3), r.rows.filter((x) => x[9] === "Overdue").length);
  assert.ok(total(3) > 0 && total(4) > 0, "the sample data shows both cases");
  const first = r.rows[0];
  assert.equal(filterRows(r, { ...noFilter, selects: { 5: "Cleared" } }).every((x) => x[5] === "Cleared"), true);
  assert.ok(filterRows(r, { ...noFilter, from: first[4], to: first[4] }).includes(first), "the limits are inclusive");
  assert.equal(filterRows(r, { ...noFilter, to: "2000-01-01" }).length, 0);
});

test("files are safe to open in Excel", () => {
  const grid = {
    columns: [{ label: "Name" }, { label: "Date", kind: "date" }, { label: "Amount", kind: "money" }],
    rows: [['=HYPERLINK("x")', "2026-03-01", 1234567], ["A & <B>, सौर\u0001", "", -5]],
  };
  const csv = toCsv(grid);
  assert.ok(csv.startsWith("\uFEFFName,Date,Amount\r\n"));
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")",2026-03-01,1234567`), "a formula becomes text");
  assert.ok(csv.includes(",-5"), "a negative number stays a number");
  const sheet = strFromU8(unzipSync(toXlsx([{ name: "Report", grid }]))["xl/worksheets/sheet1.xml"]);
  assert.ok(sheet.includes("<v>46082</v>"), "a date is an Excel day number");
  assert.ok(sheet.includes("A &amp; &lt;B&gt;, सौर<") && !sheet.includes("<f>"));
});

test("each text of the public website has a translation", () => {
  for (const code of ["kok", "mr"]) {
    const texts = readLocale(code);
    assert.deepEqual(keys.filter((k) => !texts[k]), [], code);
    assert.deepEqual(Object.keys(texts).filter((k) => !keys.includes(k)), [], `${code}: not in use`);
  }
});

test("an application goes from submission to the sanction order", () => {
  const citizen = { id: "usr-101", name: "Aarav Naik", role: "applicant" };
  const admin = { id: "usr-301", name: "Director", role: "admin" };
  const scheme = schemes[0];
  const files = Object.fromEntries(scheme.documentsRequired.map((d) => [d, `x1/${d}.pdf`]));
  const input = { amount: 5000, location: "Mapusa", taluka: "Bardez", capacity: "3 kW", details: {}, files };
  assert.throws(() => createApplication([], scheme, { ...input, files: {} }, citizen), /Upload these documents/);
  assert.throws(() => createApplication([], scheme, { ...input, amount: scheme.maxSubsidy + 1 }, citizen), /more than/);
  let a = createApplication([], scheme, input, citizen, new Date("2026-05-01T10:00:00Z"));
  assert.equal(a.id, "APP-2026-0001");
  assert.equal(createApplication([a], scheme, input, citizen, new Date("2026-05-01T10:00:00Z")).id, "APP-2026-0002");

  const [doc, ...others] = scheme.documentsRequired;
  assert.throws(() => decide(a, "approve", { remarks: "", verified: others }, officer), /Verify all/);
  assert.throws(() => decide(a, "clarify", { remarks: " ", verified: others }, officer), /Write remarks/);
  assert.throws(() => decide(a, "approve", { remarks: "", verified: [doc, ...others] }, admin), /cannot decide/);
  a = decide(a, "clarify", { remarks: "The bill is old.", verified: others }, officer);
  assert.equal(a.status, "Under Verification");
  assert.throws(() => replaceDocument(a, others[0], "x2/new.pdf", citizen), "a verified document stays");
  assert.throws(() => replaceDocument(a, doc, "x2/new.pdf", { ...citizen, id: "usr-102" }), "another applicant");
  a = replaceDocument(a, doc, "x2/new.pdf", citizen);

  const verified = scheme.documentsRequired;
  for (const stage of ["Document Verification", "Site Inspection", "Scrutiny"]) {
    assert.equal(currentStep(a).stage, stage);
    a = decide(a, "approve", { remarks: "", verified }, officer);
  }
  assert.equal(a.status, "Approved");
  assert.ok(!canDecide(a, "officer") && canDecide(a, "admin"), "only the Director makes the sanction");
  a = decide(a, "approve", { remarks: "", verified }, admin);
  assert.equal(a.sanctionNo, "DNRE/2026/0001");
  assert.equal(decide({ ...a, sanctionNo: undefined, workflow: a.workflow.map((w) => (w.stage === "Sanction" ? { ...w, status: "pending" } : w)) }, "reject", { remarks: "No", verified }, admin).status, "Rejected");
});

test("the scheme editor keeps the address, refuses a double name and writes the history", () => {
  const { id, slug, beneficiaries, totalDisbursed, log, ...input } = schemes[0];
  let all = saveScheme(schemes, id, { ...input, name: "Changed name", maxSubsidy: 1 }, "Director");
  assert.equal(all[0].slug, slug);
  assert.equal(all[0].log[0].action, "Changed: name, maximum subsidy");
  assert.equal(saveScheme(all, id, { ...input, name: "Changed name", maxSubsidy: 1 }, "Director"), all, "no change");
  assert.throws(() => saveScheme(all, undefined, { ...input, name: "changed NAME" }, "Director"), /exists/);
  assert.throws(() => saveScheme(all, undefined, { ...input, name: "New", documentsRequired: [] }, "Director"), /at least one/);
  all = saveScheme(all, undefined, { ...input, name: "Solar Cooker (2026)" }, "Director");
  assert.equal(all.at(-1).slug, "solar-cooker-2026");
  assert.deepEqual(toLines(" a \n\nb\na"), ["a", "b"]);
});

test("the content of an upload decides its type, not its name", () => {
  const bytes = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
  assert.equal(fileType(bytes("%PDF-1.7")), "application/pdf");
  assert.equal(fileType(bytes("\x89PNG\r\n\x1a\n")), "image/png");
  assert.equal(fileType(bytes("<html><script>")), undefined);
  assert.equal(fileType(new Uint8Array()), undefined);
  assert.equal(fileName("abc1/My file.pdf"), "My file.pdf");
  assert.equal(fileName("Sample.pdf"), "Sample.pdf");
});

test("a PDF has correct positions for its objects", () => {
  const pdf = Buffer.from(makePdf({ title: "Order (1) \\ ₹5 सौर", rows: [["A", "B"]], text: Array(80).fill("A long line of text. ".repeat(12)), sign: "Director" })).toString("latin1");
  const table = Number(pdf.match(/startxref\n(\d+)/)[1]);
  assert.ok(pdf.startsWith("xref", table));
  const offsets = [...pdf.slice(table).matchAll(/^(\d{10}) 00000 n/gm)].map((m) => Number(m[1]));
  offsets.forEach((at, i) => assert.ok(pdf.startsWith(`${i + 1} 0 obj`, at), `object ${i + 1}`));
  for (const m of pdf.matchAll(/\/Length (\d+) >>\nstream\n/g)) assert.ok(pdf.startsWith("\nendstream", m.index + m[0].length + Number(m[1])));
  assert.ok(Number(pdf.match(/\/Count (\d+)/)[1]) > 1, "long text goes to the next page");
  assert.ok(pdf.includes("Order \\(1\\) \\\\ Rs 5 ???)"));
});

test("the map and the table use the same 12 talukas and totals", () => {
  assert.equal(talukas.length, 12);
  assert.deepEqual(talukaShapes.map((s) => s.name).sort(), talukas);
  assert.deepEqual(Object.keys(districts), ["North Goa", "South Goa", "Kushavati"]);
  for (const total of [0, 1, 1842, 124500000]) assert.equal(byTaluka(total).reduce((n, x) => n + x.part, 0), total);
  const r = reports["beneficiary-map"](sources());
  assert.equal(r.summary(r.rows).rows.reduce((n, x) => n + x[2], 0), schemes.reduce((n, s) => n + s.beneficiaries, 0));
});

test("only the correct site password opens the lock", () => {
  const basic = (text) => `Basic ${Buffer.from(text).toString("base64")}`;
  assert.ok(hasPassword(basic("anyone:a:b सौर"), "a:b सौर"));
  for (const sent of [null, "", "Basic", basic(""), basic("a:b"), basic("x:A:B सौर"), `Bearer ${basic("x:a:b सौर").slice(6)}`]) {
    assert.ok(!hasPassword(sent, "a:b सौर"), String(sent));
  }
});
