// MIS reports: rows, filters and files (RFP section 7D). The .ts endings let "npm test" load this file directly.
import { strToU8, zipSync } from "fflate";
import { isFinal, openReferral, sla, type ClearanceItem, type ClearanceState } from "./clearance.ts";
import { dateInGoa, docState, rating, type FieldWork } from "./field-work.ts";
import { byTaluka } from "./goa.ts";
import type { Application, Scheme } from "./mock-data";

export type Cell = string | number;
export type Column = {
  label: string;
  /** "date" is YYYY-MM-DD. */
  kind?: "date" | "number" | "money";
  /** Shows a list of the values as a filter. */
  filter?: boolean;
};
export type Grid = { columns: Column[]; rows: Cell[][] };
export type Report = Grid & {
  title: string;
  description: string;
  summary?: (rows: Cell[][]) => Grid & { title: string };
};
export type Sources = { applications: Application[]; schemes: Scheme[]; clearances: ClearanceState; field: FieldWork };

const DAY = 24 * 60 * 60 * 1000;

const holder = (i: ClearanceItem) =>
  isFinal(i)
    ? ""
    : i.status === "Referred"
      ? (openReferral(i)?.authority.name ?? "")
      : i.status === "Objection Raised"
        ? "Applicant"
        : i.recommended
          ? "Director"
          : i.type.section;

const daysOpen = (a: Application, now: number) => Math.floor((now - Date.parse(a.submittedOn)) / DAY);

export const reports: Record<string, (s: Sources, now?: number) => Report> = {
  "clearance-pendency": ({ clearances }, now = Date.now()) => ({
    title: "Clearance pendency and turnaround",
    description: "Each clearance, who must act now, and the time used against the time limit.",
    columns: [
      { label: "Request" },
      { label: "Clearance", filter: true },
      { label: "Section", filter: true },
      { label: "Applicant" },
      { label: "Submitted", kind: "date" },
      { label: "Status", filter: true },
      { label: "Waiting for" },
      { label: "Time limit (days)", kind: "number" },
      { label: "Days used", kind: "number" },
      { label: "Time status", filter: true },
      { label: "Decided", kind: "date" },
    ],
    rows: clearances.requests.flatMap((r) =>
      r.items.map((i) => {
        const { days, overdue } = sla(r, i, now);
        return [
          r.id,
          i.type.name,
          i.type.section,
          r.applicantName,
          dateInGoa(r.submittedOn),
          i.status,
          holder(i),
          i.type.slaDays,
          days,
          isFinal(i) ? (overdue ? "Decided late" : "Decided in time") : overdue ? "Overdue" : "In time",
          i.finalisedOn ? dateInGoa(i.finalisedOn) : "",
        ];
      })
    ),
    summary: (rows) => ({
      title: "Summary for each section",
      columns: [
        { label: "Section" },
        { label: "Clearances", kind: "number" },
        { label: "Open", kind: "number" },
        { label: "Overdue", kind: "number" },
        { label: "Decided", kind: "number" },
        { label: "Average days to decide", kind: "number" },
        { label: "Decided in time (%)", kind: "number" },
      ],
      rows: [...new Set(rows.map((r) => r[2]))].sort().map((section) => {
        const mine = rows.filter((r) => r[2] === section);
        const decided = mine.filter((r) => r[10]);
        const count = (state: string) => mine.filter((r) => r[9] === state).length;
        return [
          section,
          mine.length,
          mine.length - decided.length,
          count("Overdue"),
          decided.length,
          decided.length ? Math.round((decided.reduce((s, r) => s + Number(r[8]), 0) / decided.length) * 10) / 10 : "",
          decided.length ? Math.round((count("Decided in time") / decided.length) * 100) : "",
        ];
      }),
    }),
  }),

  "clearance-audit": ({ clearances }) => ({
    title: "Clearance audit trail",
    description: "Each action on each request: who, when and why.",
    columns: [
      { label: "Date", kind: "date" },
      { label: "Time" },
      { label: "Request" },
      { label: "Clearance", filter: true },
      { label: "User", filter: true },
      { label: "Action" },
      { label: "Remarks" },
    ],
    rows: clearances.requests
      .flatMap((r) => r.audit.map((e) => ({ ...e, id: r.id })))
      .sort((a, b) => b.at.localeCompare(a.at))
      .map((e) => [
        dateInGoa(e.at),
        new Date(e.at).toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }),
        e.id,
        e.clearance ?? "",
        e.actor,
        e.action,
        e.note ?? "",
      ]),
  }),

  applications: ({ applications }) => ({
    title: "Subsidy applications",
    description: "All subsidy applications and their status.",
    columns: [
      { label: "Application" },
      { label: "Applicant" },
      { label: "Scheme", filter: true },
      { label: "Location" },
      { label: "Capacity" },
      { label: "Submitted", kind: "date" },
      { label: "Status", filter: true },
      { label: "Amount", kind: "money" },
    ],
    rows: applications.map((a) => [
      a.id,
      a.applicantName,
      a.schemeName,
      a.location,
      a.capacity ?? "",
      dateInGoa(a.submittedOn),
      a.status,
      a.amount,
    ]),
  }),

  "pending-applications": ({ applications }, now = Date.now()) => ({
    title: "Subsidy applications pending for more than 15 days",
    description: "Open applications, the oldest first, with the stage that is not complete.",
    columns: [
      { label: "Application" },
      { label: "Applicant" },
      { label: "Scheme", filter: true },
      { label: "Submitted", kind: "date" },
      { label: "Days open", kind: "number" },
      { label: "Status", filter: true },
      { label: "Stage", filter: true },
      { label: "Amount", kind: "money" },
    ],
    rows: applications
      .filter((a) => !["Draft", "Rejected", "Disbursed"].includes(a.status) && daysOpen(a, now) > 15)
      .sort((a, b) => a.submittedOn.localeCompare(b.submittedOn))
      .map((a) => [
        a.id,
        a.applicantName,
        a.schemeName,
        dateInGoa(a.submittedOn),
        daysOpen(a, now),
        a.status,
        a.workflow.find((w) => w.status === "in_progress" || w.status === "pending")?.stage ?? "",
        a.amount,
      ]),
  }),

  beneficiaries: ({ applications }) => ({
    title: "Beneficiaries and payments",
    description: "Applications with a sanction, and the payment status.",
    columns: [
      { label: "Beneficiary" },
      { label: "Application" },
      { label: "Scheme", filter: true },
      { label: "Location" },
      { label: "Sanction number" },
      { label: "Submitted", kind: "date" },
      { label: "Payment", filter: true },
      { label: "Amount", kind: "money" },
    ],
    rows: applications
      .filter((a) => ["Sanctioned", "Disbursed"].includes(a.status))
      .map((a) => [
        a.applicantName,
        a.id,
        a.schemeName,
        a.location,
        a.sanctionNo ?? "",
        dateInGoa(a.submittedOn),
        a.status === "Disbursed" ? "Paid" : "Not paid",
        a.amount,
      ]),
  }),

  schemes: ({ schemes }) => ({
    title: "Scheme performance",
    description: "Beneficiaries and payments for each scheme.",
    columns: [
      { label: "Scheme" },
      { label: "Category", filter: true },
      { label: "Status", filter: true },
      { label: "Started", kind: "date" },
      { label: "Beneficiaries", kind: "number" },
      { label: "Paid", kind: "money" },
      { label: "Average for each beneficiary", kind: "money" },
    ],
    rows: schemes.map((s) => [
      s.name,
      s.category,
      s.status,
      dateInGoa(s.launchedOn),
      s.beneficiaries,
      s.totalDisbursed,
      s.beneficiaries ? Math.round(s.totalDisbursed / s.beneficiaries) : "",
    ]),
  }),

  "beneficiary-map": ({ schemes }) => ({
    title: "Beneficiaries on the map of Goa",
    description: "Beneficiaries and payments in each taluka, for each scheme.",
    columns: [
      { label: "Taluka", filter: true },
      { label: "District", filter: true },
      { label: "Scheme", filter: true },
      { label: "Category", filter: true },
      { label: "Beneficiaries", kind: "number" },
      { label: "Paid", kind: "money" },
    ],
    rows: schemes.flatMap((s) => {
      const paid = byTaluka(s.totalDisbursed);
      return byTaluka(s.beneficiaries).map((x, i) => [x.taluka, x.district, s.shortName, s.category, x.part, paid[i].part]);
    }),
    summary: (rows) => ({
      title: "Total for each taluka",
      columns: [{ label: "Taluka" }, { label: "District" }, { label: "Beneficiaries", kind: "number" }, { label: "Paid", kind: "money" }],
      rows: [...new Set(rows.map((r) => r[0]))]
        .map((taluka) => {
          const mine = rows.filter((r) => r[0] === taluka);
          const total = (i: number) => mine.reduce((n, r) => n + Number(r[i]), 0);
          return [taluka, mine[0][1], total(4), total(5)];
        })
        .sort((a, b) => Number(b[2]) - Number(a[2])),
    }),
  }),

  installers: ({ field }, now = Date.now()) => ({
    title: "Installer register",
    description: "Firms, ratings and the document that expires first.",
    columns: [
      { label: "Number" },
      { label: "Firm" },
      { label: "Area", filter: true },
      { label: "Work" },
      { label: "Status", filter: true },
      { label: "Rating (of 5)", kind: "number" },
      { label: "Inspections accepted", kind: "number" },
      { label: "First document to expire" },
      { label: "Expiry", kind: "date" },
      { label: "Document status", filter: true },
    ],
    rows: field.installers.map((i) => {
      const [first] = [...i.documents].sort((a, b) => a.expiresOn.localeCompare(b.expiresOn));
      return [
        i.id,
        i.name,
        i.area,
        i.categories.join(", "),
        i.status,
        rating(i) ?? "",
        i.scores.length,
        first.name,
        first.expiresOn,
        docState(first, now),
      ];
    }),
  }),
};

export type Filters = { text: string; from: string; to: string; selects: Record<number, string> };

/** The date range uses the first date column. */
export function filterRows({ columns, rows }: Grid, f: Filters) {
  const date = columns.findIndex((c) => c.kind === "date");
  const words = f.text.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter(
    (r) =>
      words.every((w) => r.join(" ").toLowerCase().includes(w)) &&
      (!f.from || String(r[date]) >= f.from) &&
      (!f.to || String(r[date]) <= f.to) &&
      Object.entries(f.selects).every(([i, v]) => !v || r[Number(i)] === v)
  );
}

/** Text that starts with one of these characters can run as a formula in Excel. */
const csvCell = (v: Cell) => {
  const s = typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};

/** The first character (BOM) tells Excel that the file is UTF-8. */
export const toCsv = ({ columns, rows }: Grid) =>
  "\uFEFF" + [columns.map((c) => c.label), ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";

const xml = (v: Cell) =>
  String(v)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const letter = (i: number) => String.fromCharCode(65 + i);
/** Excel counts days from 1899-12-30. */
const serial = (date: string) => (Date.parse(date) - Date.UTC(1899, 11, 30)) / DAY;
const styleOf = { date: 2, money: 3, number: 0 };

// ponytail: up to 26 columns for each sheet, which is more than all the reports have.
function sheet({ columns, rows }: Grid) {
  const cell = (v: Cell, r: number, c: number, style = 0) => {
    const at = `r="${letter(c)}${r}" s="${style}"`;
    return typeof v === "number" ? `<c ${at}><v>${v}</v></c>` : `<c ${at} t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
  };
  const body = rows.map((row, r) => {
    const cells = row.map((v, c) => {
      const { kind } = columns[c];
      if (v === "") return "";
      return cell(kind === "date" ? serial(String(v)) : v, r + 2, c, kind && styleOf[kind]);
    });
    return `<row r="${r + 2}">${cells.join("")}</row>`;
  });
  const width = (c: number) => Math.min(60, Math.max(12, ...[columns[c].label, ...rows.map((r) => r[c])].map((v) => String(v).length + 3)));
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${columns
    .map((_, c) => `<col min="${c + 1}" max="${c + 1}" width="${width(c)}" customWidth="1"/>`)
    .join("")}</cols><sheetData><row r="1">${columns.map((c, i) => cell(c.label, 1, i, 1)).join("")}</row>${body.join(
    ""
  )}</sheetData><autoFilter ref="A1:${letter(columns.length - 1)}${rows.length + 1}"/></worksheet>`;
}

const NS = "http://schemas.openxmlformats.org";
const rupees = '[>=10000000]"₹ "##\\,##\\,##\\,##0;[>=100000]"₹ "##\\,##\\,##0;"₹ "##,##0';

/** A small .xlsx writer: numbers and dates stay numbers and dates, so that Excel can sort and add them. */
export function toXlsx(sheets: { name: string; grid: Grid }[]) {
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const files: Record<string, string> = {
    "[Content_Types].xml": `${head}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets
      .map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)
      .join("")}</Types>`,
    "_rels/.rels": `${head}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${head}<workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><sheets>${sheets
      .map((s, i) => `<sheet name="${xml(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
      .join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${head}<Relationships xmlns="${NS}/package/2006/relationships">${sheets
      .map((_, i) => `<Relationship Id="rId${i + 1}" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`)
      .join("")}<Relationship Id="rId${sheets.length + 1}" Type="${NS}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    // Cell styles: 0 normal, 1 header, 2 date, 3 rupees.
    "xl/styles.xml": `${head}<styleSheet xmlns="${NS}/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd\\-mmm\\-yyyy"/><numFmt numFmtId="165" formatCode="${xml(rupees)}"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf xfId="0"/><xf xfId="0" fontId="1" applyFont="1"/><xf xfId="0" numFmtId="164" applyNumberFormat="1"/><xf xfId="0" numFmtId="165" applyNumberFormat="1"/></cellXfs></styleSheet>`,
  };
  sheets.forEach((s, i) => (files[`xl/worksheets/sheet${i + 1}.xml`] = sheet(s.grid)));
  return zipSync(Object.fromEntries(Object.entries(files).map(([name, text]) => [name, strToU8(text)])));
}
