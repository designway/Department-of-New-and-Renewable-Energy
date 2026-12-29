"use client";
import { useId, useRef, useState } from "react";
import { Download, ExternalLink, Eye, X } from "lucide-react";
import { useT } from "@/components/lang-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { sampleDocument } from "@/lib/documents";
import { fileName, isUpload, loadFile } from "@/lib/files";
import { makePdf, type PdfDoc } from "@/lib/pdf";
import { cn } from "@/lib/utils";

type Props = {
  /** Shown as the title, and used as the file name. */
  name: string;
  /** Path of an upload, or the name of a sample file. */
  file?: string;
  /** Details on the page that stands in for a sample file. */
  about?: [string, string][];
  /** Document that the system makes. */
  pdf?: PdfDoc;
  /** Address of a file on the server, or a data address of a photograph. */
  url?: string;
  className?: string;
};

/** "View" opens the document on the page. "Download" saves it. */
export function DocActions({ name, file, about, pdf, url, className }: Props) {
  const t = useT();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<{ src: string; image: boolean } | null>(null);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    if (url) return { src: url, image: url.startsWith("data:image/") };
    const blob =
      file && isUpload(file)
        ? await loadFile(file).catch(() => undefined)
        : new Blob([makePdf(pdf ?? sampleDocument(file ?? name, about))], { type: "application/pdf" });
    if (!blob) return void setError(t("This file is not in this browser. Open it in the browser that sent it."));
    return { src: URL.createObjectURL(blob), image: blob.type.startsWith("image/") };
  };
  const release = (src?: string) => src?.startsWith("blob:") && URL.revokeObjectURL(src);

  const view = async () => {
    const doc = await load();
    if (!doc) return;
    setOpen(doc);
    dialog.current?.showModal();
  };
  const download = async () => {
    const doc = open ?? (await load());
    if (!doc) return;
    const saveAs = file && isUpload(file) ? fileName(file) : doc.image ? name : `${name.replace(/\.pdf$/i, "").replaceAll("/", "-")}.pdf`;
    Object.assign(document.createElement("a"), { href: doc.src, download: saveAs }).click();
    if (!open) setTimeout(() => release(doc.src), 1000);
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-1", className)}>
      <Button type="button" variant="outline" size="sm" onClick={view}>
        <Eye className="h-4 w-4" /> {t("View")}<span className="sr-only"> {name}</span>
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={download} title={t("Download")}>
        <Download className="h-4 w-4" /><span className="sr-only">{t("Download")} {name}</span>
      </Button>
      {error && <p role="alert" className="basis-full text-xs text-destructive">{error}</p>}

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        {...{ closedby: "any" }}
        onClose={() => {
          release(open?.src);
          setOpen(null);
        }}
        className="doc-viewer m-auto h-[92dvh] w-[min(64rem,96vw)] max-w-none max-h-none overflow-hidden rounded-lg border bg-background p-0 text-left text-foreground shadow-xl open:flex flex-col"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-3">
          <h1 id={titleId} className="min-w-0 flex-1 basis-40 break-words text-sm font-semibold">{name}</h1>
          <div className="flex items-center gap-1">
            <Button type="button" variant="outline" size="sm" onClick={download}>
              <Download className="h-4 w-4" /> {t("Download")}
            </Button>
            {open && !open.src.startsWith("data:") && (
              <a href={open.src} target="_blank" rel="noopener" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                <ExternalLink className="h-4 w-4" /><span className="sr-only sm:not-sr-only">{t("New tab")}</span>
              </a>
            )}
            <Button type="button" variant="ghost" size="sm" autoFocus onClick={() => dialog.current?.close()}>
              <X className="h-4 w-4" /><span className="sr-only">{t("Close")}</span>
            </Button>
          </div>
        </div>
        {open &&
          (open.image ? (
            <div className="flex-1 min-h-0 overflow-auto bg-muted p-3">
              <img src={open.src} alt={name} className="mx-auto max-w-full" />
            </div>
          ) : navigator.pdfViewerEnabled === false ? (
            <p className="p-6 text-sm">{t("This browser cannot show a PDF here. Open it in a new tab or download it.")}</p>
          ) : (
            <iframe src={`${open.src}#navpanes=0&pagemode=none&view=FitH`} title={name} className="flex-1 min-h-0 w-full bg-muted" />
          ))}
      </dialog>
    </div>
  );
}
