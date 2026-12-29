import { cache } from "react";
import { cookies } from "next/headers";
import kok from "@/locales/kok.json";
import mr from "@/locales/mr.json";
import { CONTRAST_COOKIE, TEXT_COOKIE, textSizes } from "./display";
import { LANG_COOKIE, i18nFor, isLang, type Lang, type Messages } from "./i18n";

const locales: Record<Lang, Messages> = { en: {}, kok, mr };

/** Language of the public website for this visitor. */
export const getI18n = cache(async () => {
  const saved = (await cookies()).get(LANG_COOKIE)?.value;
  const lang = isLang(saved) ? saved : "en";
  return i18nFor(lang, locales[lang]);
});

/** Text size and contrast for this visitor, on the website and in the portal. */
export const getDisplay = cache(async () => {
  const saved = await cookies();
  const size = Number(saved.get(TEXT_COOKIE)?.value);
  return { textSize: textSizes.includes(size) ? size : 100, highContrast: saved.get(CONTRAST_COOKIE)?.value === "high" };
});
