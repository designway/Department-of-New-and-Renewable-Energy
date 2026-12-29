"use server";

import { cookies } from "next/headers";
import { CONTRAST_COOKIE, TEXT_COOKIE, textSizes } from "@/lib/display";
import { LANG_COOKIE, isLang, type Lang } from "@/lib/i18n";

const keep = { path: "/", maxAge: 365 * 24 * 60 * 60, sameSite: "lax" } as const;

export async function setLanguage(lang: Lang) {
  if (isLang(lang)) (await cookies()).set(LANG_COOKIE, lang, keep);
}

export async function setTextSize(size: number) {
  if (textSizes.includes(size)) (await cookies()).set(TEXT_COOKIE, String(size), keep);
}

export async function setHighContrast(on: boolean) {
  (await cookies()).set(CONTRAST_COOKIE, on ? "high" : "normal", keep);
}
