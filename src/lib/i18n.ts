import { formatDate } from "./utils";

/** To add a language: add it here, add src/locales/<code>.json, and import that file in i18n-server.ts. */
export const languages = { en: "English", kok: "कोंकणी", mr: "मराठी" } as const;
export type Lang = keyof typeof languages;
export type Messages = Record<string, string>;
export type Translate = (text: string, values?: Record<string, string | number>) => string;

export const LANG_COOKIE = "dnre_lang";
export const isLang = (v?: string): v is Lang => !!v && Object.hasOwn(languages, v);

/** The English text is the key. Text without a translation stays in English. */
export const translator =
  (messages: Messages = {}): Translate =>
  (text, values = {}) =>
    Object.entries(values).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), messages[text] ?? text);

// Chrome has no Konkani dates, so the text would change after the page loads. These are the Unicode CLDR names.
const konkaniMonths = "जाने,फेब्रु,मार्च,एप्री,मे,जून,जुल,ऑग,सप्टें,ऑक्टो,नोव्हें,डिसें".split(",");

/** Texts and dates of one language. */
export function i18nFor(lang: Lang = "en", messages: Messages = {}) {
  // Western digits in all languages, so that dates agree with amounts and reference numbers.
  const locale = lang === "en" ? "en-IN" : "mr-IN-u-nu-latn";
  const inKonkani = lang === "kok";
  return {
    lang,
    messages,
    t: translator(messages),
    date: (d: string) => {
      const x = new Date(d);
      return inKonkani ? `${x.getDate()} ${konkaniMonths[x.getMonth()]}, ${x.getFullYear()}` : formatDate(d, locale);
    },
    month: (d: string) => {
      const x = new Date(d);
      return inKonkani ? konkaniMonths[x.getMonth()] : x.toLocaleDateString(locale, { month: "short" }).toUpperCase();
    },
  };
}
