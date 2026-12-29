"use client";
import { createContext, useContext, useMemo } from "react";
import { i18nFor, type Lang, type Messages } from "@/lib/i18n";

const I18nContext = createContext(i18nFor());

export function LangProvider({ lang, messages, children }: { lang: Lang; messages: Messages; children: React.ReactNode }) {
  const i18n = useMemo(() => i18nFor(lang, messages), [lang, messages]);
  return <I18nContext value={i18n}>{children}</I18nContext>;
}

/** Texts and dates in client components. The portal has no provider, so it is in English. */
export const useI18n = () => useContext(I18nContext);
export const useT = () => useI18n().t;
