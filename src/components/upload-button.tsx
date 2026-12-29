"use client";
import { useState } from "react";
import { Upload } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ACCEPT, saveFile } from "@/lib/files";
import { cn } from "@/lib/utils";

/** Checks and stores one file, and gives back its path. */
export function UploadButton({ name, hasFile, required, onUpload }: { name: string; hasFile: boolean; required?: boolean; onUpload: (path: string) => void }) {
  const [error, setError] = useState("");
  const choose = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      onUpload(await saveFile(file));
      setError("");
    } catch (problem) {
      setError((problem as Error).message);
      input.value = "";
    }
  };
  return (
    <div className="text-right">
      <label
        className={cn(
          buttonVariants({ variant: hasFile ? "ghost" : "outline", size: "sm" }),
          "relative cursor-pointer focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"
        )}
      >
        <Upload className="h-4 w-4" /> {hasFile ? "Replace" : "Upload"}
        <span className="sr-only"> {name}</span>
        <input type="file" accept={ACCEPT} required={required && !hasFile} onChange={choose} className="sr-only" />
      </label>
      {error && <p role="alert" className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
}
