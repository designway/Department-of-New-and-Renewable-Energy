"use client";
// ponytail: browser storage stands in for the API so a demo works across roles. Replace this file when the backend exists.
import { useSyncExternalStore } from "react";
import { deleteAllFiles } from "./files";

const reloads: (() => void)[] = [];

/** `key` must start with "dnre_", so that resetDemoData finds it. With `initial`, the server shows that data. */
export function createStore<T, I extends T | null = null>(key: `dnre_${string}`, seed: () => T, initial = null as I) {
  const listeners = new Set<() => void>();
  let state: T | null = null;

  const read = (): T => {
    if (state) return state;
    try {
      const saved = localStorage.getItem(key);
      if (saved) return (state = JSON.parse(saved) as T);
    } catch {
      // Storage is blocked or damaged. Use the sample data.
    }
    return (state = seed());
  };
  const notify = () => listeners.forEach((l) => l());
  const reload = () => {
    state = null;
    notify();
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  };

  reloads.push(reload);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => (e.key === key || e.key === null) && reload());
  }

  return {
    /** `initial` (or null) on the server and during hydration, then the saved state. */
    use: () => useSyncExternalStore<T | I>(subscribe, read, () => initial),
    update: (change: (s: T) => T) => {
      state = change(read());
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch {
        // Storage is blocked or full. The change stays in memory until reload.
      }
      notify();
    },
  };
}

const never = () => () => {};
/** False on the server and during hydration, when the saved state is not known. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false);

/** Puts all demo data back to the samples. */
export function resetDemoData() {
  Object.keys(localStorage).filter((k) => k.startsWith("dnre_")).forEach((k) => localStorage.removeItem(k));
  reloads.forEach((r) => r());
  deleteAllFiles().catch(() => {});
}
