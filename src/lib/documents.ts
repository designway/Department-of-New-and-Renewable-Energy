// Documents that the system makes, as PDF content.
import { projectTitle, type ClearanceItem, type ClearanceRequest, type Referral } from "./clearance.ts";
import type { Application, Notification } from "./mock-data";
import type { PdfDoc } from "./pdf";
import { formatCurrency, formatDate } from "./utils";

/** Stands in for the file when sample data has only a name. */
export const sampleDocument = (name: string, about: [string, string][] = []): PdfDoc => ({
  title: name.replace(/^Sample - |\.\w+$/g, ""),
  rows: about,
  text: ["This page stands in for the uploaded document. The sample data has no file. When you upload a file, this window shows your file."],
});

export function sanctionOrder(a: Application): PdfDoc {
  const issued = a.workflow.find((w) => w.stage === "Sanction")?.date;
  return {
    title: "Sanction order",
    rows: [
      ["Sanction number", a.sanctionNo ?? ""],
      ["Date", issued ? formatDate(issued) : ""],
      ["Application", a.id],
      ["Beneficiary", a.applicantName],
      ["Scheme", a.schemeName],
      ["Location", a.location],
      ...(a.capacity ? [["Capacity", a.capacity] as [string, string]] : []),
      ["Subsidy", formatCurrency(a.amount)],
    ],
    text: [
      "The Department sanctions the subsidy shown above for this installation, under the rules of the scheme.",
      "The Department pays the amount through Direct Benefit Transfer to the registered bank account of the beneficiary.",
      "The beneficiary must keep the installation in operation and must permit an inspection by the Department.",
    ],
    sign: "Director, DNRE",
  };
}

export const notificationPdf = (n: Notification): PdfDoc => ({
  title: n.title,
  rows: [["Type", n.type], ["Date", formatDate(n.date)]],
  text: [n.summary, "The signed copy from the Department replaces this sample text."],
});

export const referenceLetter = (request: ClearanceRequest, item: ClearanceItem, r: Referral): PdfDoc => ({
  title: `Request for concurrence: ${item.type.name}`,
  rows: [["To", r.authority.name], ["Reference", r.ref], ["Date", formatDate(r.sentOn)], ["Reply by", formatDate(r.dueOn)]],
  text: [
    `${request.applicantName} has applied for this clearance. Project: ${projectTitle(request.project)}, at ${request.project.location}, ${request.project.taluka} taluka.`,
    `Please send your concurrence or your objections by ${formatDate(r.dueOn)}.`,
    `Attached: ${item.type.documents.join(", ")}.`,
  ],
  sign: `DNRE ${item.type.section}`,
});
