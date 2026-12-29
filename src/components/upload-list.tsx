"use client";
import { CheckCircle2, FileText } from "lucide-react";
import { DocActions } from "@/components/doc-actions";
import { Button } from "@/components/ui/button";
import { UploadButton } from "@/components/upload-button";
import { fileName } from "@/lib/files";

type Files = Record<string, string>;

/** Documents step of a form: one row for each document. The user can look at each file before the submission. */
export function UploadList({ documents, files, onChange, help }: { documents: string[]; files: Files; onChange: (f: Files) => void; help?: (doc: string) => string }) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <p className="text-sm text-muted-foreground">
          Upload each document once. Use PDF, JPG or PNG, with a maximum of 5 MB for each file.
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange({ ...files, ...Object.fromEntries(documents.map((d) => [d, files[d] ?? `Sample - ${d}.pdf`.replaceAll("/", "-")])) })}
        >
          Use sample files (demo)
        </Button>
      </div>
      <ul className="space-y-2">
        {documents.map((d) => (
          <li key={d} className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-md border bg-muted/30">
            <div className="flex items-start gap-3 min-w-0 flex-1 basis-48">
              {files[d] ? (
                <CheckCircle2 className="h-4 w-4 mt-0.5 text-emerald shrink-0" />
              ) : (
                <FileText className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-sm font-medium">{d}</div>
                <div className="text-xs text-muted-foreground break-words">{files[d] ? fileName(files[d]) : (help?.(d) ?? "No file")}</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {files[d] && <DocActions name={d} file={files[d]} />}
              <UploadButton name={d} hasFile={!!files[d]} required onUpload={(path) => onChange({ ...files, [d]: path })} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
