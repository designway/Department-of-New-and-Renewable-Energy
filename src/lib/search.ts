export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const param = (value?: string | string[]) => ([value].flat()[0] ?? "").trim();

const simple = (s: string) => s.normalize("NFC").toLowerCase();

/** True when the texts contain every word of the query. An empty query matches everything. */
export function matches(query: string, ...texts: string[]) {
  const all = simple(texts.join(" "));
  return simple(query).split(/\s+/).every((word) => all.includes(word));
}
