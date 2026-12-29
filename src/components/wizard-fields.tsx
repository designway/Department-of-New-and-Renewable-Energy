import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { talukas } from "@/lib/goa";

type Base = { id: string; label: string; value: string; onValue: (v: string) => void };

/** A field is necessary unless it has required={false}. */
export function TextField({ id, label, value, onValue, required = true, ...props }: Base & Omit<React.ComponentProps<"input">, "id" | "value">) {
  return (
    <div>
      <Label htmlFor={id}>
        {label} {!required && <span className="font-normal text-muted-foreground">(optional)</span>}
      </Label>
      <Input id={id} name={id} required={required} className="mt-1.5" value={value} onChange={(e) => onValue(e.target.value)} {...props} />
    </div>
  );
}

export function TalukaField({ value, onValue }: Pick<Base, "value" | "onValue">) {
  return (
    <div>
      <Label htmlFor="taluka">Taluka</Label>
      <select
        id="taluka"
        name="taluka"
        required
        value={value}
        onChange={(e) => onValue(e.target.value)}
        className="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <option value="">Select a taluka</option>
        {talukas.map((t) => <option key={t}>{t}</option>)}
      </select>
    </div>
  );
}
