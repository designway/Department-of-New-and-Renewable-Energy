"use client";
import { deleteFiles } from "./files";
import { updateDrafts } from "./stores";

export type Draft<Data = unknown> = {
  id: string;
  userId: string;
  kind: "applications" | "clearances";
  title: string;
  /** Position in the form, for example "Step 2 of 5". */
  progress: string;
  step: number;
  savedAt: string;
  /** Paths of the uploads. */
  files: Record<string, string>;
  data: Data;
};

export function saveDraft(draft: Omit<Draft, "savedAt">) {
  updateDrafts((all) => [{ ...draft, savedAt: new Date().toISOString() }, ...all.filter((d) => d.id !== draft.id)]);
  // A reload of the page opens the draft again.
  window.history.replaceState(null, "", `?draft=${draft.id}`);
}

/** After the submission the files stay, because the application uses them. */
export function removeDraft(id: string, withFiles?: Record<string, string>) {
  updateDrafts((all) => all.filter((d) => d.id !== id));
  if (withFiles) deleteFiles(Object.values(withFiles)).catch(() => {});
}
