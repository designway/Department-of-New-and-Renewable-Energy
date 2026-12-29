import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { translator, type Translate } from "@/lib/i18n";

type Filter = { name: string; label: string; value: string; options: string[] };

/** Search and filters as a plain GET form: the result has its own address, and it works without JavaScript. */
export function ListFilter({
  action,
  query,
  hint,
  filters = [],
  count,
  t = translator(),
}: {
  action: string;
  query: string;
  hint: string;
  filters?: Filter[];
  count?: number;
  t?: Translate;
}) {
  const active = query || filters.some((f) => f.value);
  return (
    <search className="block mb-6">
      <form
        key={[query, ...filters.map((f) => f.value)].join("|")}
        action={action}
        className="grid gap-3 sm:flex sm:flex-wrap sm:items-end"
      >
        <div className="flex-1 sm:min-w-64">
          <Label htmlFor="q">{t("Search")}</Label>
          <Input id="q" name="q" type="search" defaultValue={query} placeholder={hint} className="mt-1.5" />
        </div>
        {filters.map((f) => (
          <div key={f.name}>
            <Label htmlFor={f.name}>{f.label}</Label>
            <select
              id={f.name}
              name={f.name}
              defaultValue={f.value}
              className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">{t("All")}</option>
              {f.options.map((o) => <option key={o} value={o}>{t(o)}</option>)}
            </select>
          </div>
        ))}
        <Button type="submit"><Search className="h-4 w-4" /> {t("Search")}</Button>
      </form>
      {count !== undefined && (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          {t("Results: {n}", { n: count })}
          {active && <> · <a href={action} className="text-primary underline underline-offset-4">{t("Clear search")}</a></>}
        </p>
      )}
    </search>
  );
}
