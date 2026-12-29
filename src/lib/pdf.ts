// A small PDF writer: A4 pages, Helvetica, Latin text.
// ponytail: use a PDF library when the documents need the emblem, a digital signature, or Konkani and Marathi text.
export type PdfDoc = {
  title: string;
  rows?: [label: string, value: string][];
  text?: string[];
  /** Shows a box for the signature of this officer. */
  sign?: string;
};

const [W, H, MARGIN] = [595, 842, 56];
/** Helvetica widths of the characters 32 to 126, for each 1000 units of the font size. */
const widths = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556,
  556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778,
  722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222,
  500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
const winAnsi: Record<string, string> = { "–": "\x96", "—": "\x97", "‘": "\x91", "’": "\x92", "“": "\x93", "”": "\x94", "•": "\x95", "…": "\x85" };

const encode = (s: string) =>
  s.replaceAll("₹", "Rs ").replace(/\s+/g, " ").replace(/[^\x20-\x7e]/g, (c) => winAnsi[c] ?? (/[\xa1-\xff]/.test(c) ? c : "?"));
const width = (s: string, size: number, bold: boolean) =>
  ([...s].reduce((sum, c) => sum + (widths[c.charCodeAt(0) - 32] ?? 556), 0) * size * (bold ? 1.08 : 1)) / 1000;

function wrap(text: string, max: number, size: number, bold: boolean) {
  const lines = [""];
  for (const word of encode(text).split(" ")) {
    // A word that is longer than the line is cut.
    for (const part of width(word, size, bold) > max ? word.match(/.{1,40}/g)! : [word]) {
      const next = lines.at(-1) ? `${lines.at(-1)} ${part}` : part;
      if (width(next, size, bold) <= max) lines[lines.length - 1] = next;
      else lines.push(part);
    }
  }
  return lines;
}

export function makePdf({ title, rows = [], text = [], sign }: PdfDoc): Uint8Array<ArrayBuffer> {
  const pages: string[] = [];
  let y = 0;
  const add = (command: string) => (pages[pages.length - 1] += `${command}\n`);
  const print = (s: string, x: number, size: number, bold = false, color = "0.07 0.1 0.17") =>
    add(`BT /F${bold ? 2 : 1} ${size} Tf ${color} rg ${x.toFixed(1)} ${y.toFixed(1)} Td (${s.replace(/[\\()]/g, "\\$&")}) Tj ET`);
  const center = (s: string, size: number, bold = false, color?: string) => print(s, (W - width(s, size, bold)) / 2, size, bold, color);
  const line = (at: number) => add(`0.8 0.84 0.9 RG 0.7 w ${MARGIN} ${at.toFixed(1)} m ${W - MARGIN} ${at.toFixed(1)} l S`);
  const newPage = () => {
    pages.push("BT /F2 120 Tf 0.93 0.94 0.96 rg 0.707 0.707 -0.707 0.707 160 210 Tm (SAMPLE) Tj ET\n");
    y = H - 64;
  };
  const space = (height: number) => {
    if (y - height < 70) newPage();
  };

  newPage();
  center("Government of Goa", 10);
  y -= 18;
  center("Department of New and Renewable Energy", 14, true, "0.05 0.25 0.55");
  y -= 20;
  center("SAMPLE: made by the prototype, not a valid document", 9, true, "0.78 0.12 0.12");
  y -= 12;
  line(y);
  y -= 34;
  for (const l of wrap(title, W - 2 * MARGIN, 16, true)) {
    print(l, MARGIN, 16, true);
    y -= 21;
  }
  y -= 8;
  for (const [label, value] of rows) {
    const lines = wrap(value, W - 2 * MARGIN - 160, 10.5, false);
    space(lines.length * 15);
    print(encode(label), MARGIN, 10.5, false, "0.35 0.4 0.48");
    for (const l of lines) {
      print(l, MARGIN + 160, 10.5, true);
      y -= 15;
    }
    line(y + 5);
    y -= 9;
  }
  y -= 8;
  for (const paragraph of text) {
    for (const l of wrap(paragraph, W - 2 * MARGIN, 10.5, false)) {
      space(15);
      print(l, MARGIN, 10.5);
      y -= 15;
    }
    y -= 8;
  }
  if (sign) {
    space(90);
    y -= 30;
    print("Digital signature (eSign or DSC) goes here", W - MARGIN - 210, 9, false, "0.35 0.4 0.48");
    y -= 16;
    print(encode(sign), W - MARGIN - 210, 10.5, true);
  }

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R /Lang (en-IN) >>",
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${6 + i * 2} 0 R`).join(" ")}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Title (${encode(title).replace(/[\\()]/g, "\\$&")}) /Author (DNRE prototype) >>`,
    ...pages.flatMap((page, i) => {
      const content = `${page}BT /F1 8 Tf 0.35 0.4 0.48 rg ${MARGIN} 40 Td (Page ${i + 1} of ${pages.length}) Tj ET`;
      return [
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7 + i * 2} 0 R >>`,
        `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
      ];
    }),
  ];
  let file = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n";
  const offsets = objects.map((o, i) => {
    const at = file.length;
    file += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return `${String(at).padStart(10, "0")} 00000 n \n`;
  });
  const xref = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.join("")}`;
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Uint8Array.from(file, (c) => c.charCodeAt(0));
}
