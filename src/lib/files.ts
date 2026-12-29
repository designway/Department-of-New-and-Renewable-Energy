// Uploaded files. ponytail: IndexedDB of this browser stands in for the encrypted object storage and its virus scan.
const MAX_BYTES = 5 * 1024 * 1024;
export const ACCEPT = ".pdf,.jpg,.jpeg,.png";

/** Type of the file from its first bytes. The name and the type from the browser are not proof. */
export function fileType(bytes: Uint8Array) {
  const starts = (...b: number[]) => b.every((x, i) => bytes[i] === x);
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return "application/pdf";
  if (starts(0xff, 0xd8, 0xff)) return "image/jpeg";
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
}

/** An uploaded file has the path "<id>/<name>". A path without an id is a sample, which the viewer makes. */
export const fileName = (path: string) => path.slice(path.indexOf("/") + 1);
export const isUpload = (path: string) => path.includes("/");
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function run<T>(mode: IDBTransactionMode, action: (s: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open("dnre_files", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("files");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("files", mode);
      const request = action(tx.objectStore("files"));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
      tx.addEventListener("complete", () => open.result.close());
    };
  });
}

/** Checks and stores a file, and returns its path. The error has a message for the user. */
export async function saveFile(file: File) {
  if (file.size > MAX_BYTES) throw new Error("This file is larger than 5 MB. Choose a smaller file.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = fileType(bytes);
  if (!type) throw new Error("Use a PDF, JPG or PNG file.");
  const path = `${newId()}/${file.name.replaceAll("/", "-")}`;
  try {
    await run("readwrite", (s) => s.put(new Blob([bytes], { type }), path));
  } catch {
    throw new Error("This browser cannot keep the file. Free some space, or do not use a private window.");
  }
  return path;
}

export const loadFile = (path: string) => run<Blob | undefined>("readonly", (s) => s.get(path));
export const deleteFiles = (paths: string[]) => Promise.all(paths.filter(isUpload).map((p) => run("readwrite", (s) => s.delete(p))));
export const deleteAllFiles = () => run("readwrite", (s) => s.clear());
