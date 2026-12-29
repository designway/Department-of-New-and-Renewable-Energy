"use client";
import { useState } from "react";
import { mapSize, talukaShapes } from "@/lib/goa";
import { cn, formatCurrency } from "@/lib/utils";

export type TalukaValue = { taluka: string; district: string; beneficiaries: number; paid: number };

const levels = [0.08, 0.25, 0.45, 0.7, 1];

/** Darker talukas have more beneficiaries. The table on the same page gives the same numbers as text. */
export function GoaMap({ values }: { values: TalukaValue[] }) {
  const [selected, setSelected] = useState("");
  const max = Math.max(1, ...values.map((v) => v.beneficiaries));
  const step = Math.max(1, Math.ceil(max / levels.length));
  const level = (n: number) => Math.min(levels.length - 1, Math.floor(Math.max(0, n - 1) / step));
  const of = (taluka: string) => values.find((v) => v.taluka === taluka);
  const shown = of(selected);

  return (
    <section className="mb-6 rounded-xl border bg-card p-4 md:p-6 grid md:grid-cols-[minmax(0,26rem),1fr] gap-6 break-inside-avoid">
      <svg viewBox={`0 0 ${mapSize.width} ${mapSize.height}`} aria-hidden="true" className="w-full max-h-[34rem]">
        {talukaShapes.map((s) => {
          const v = of(s.name);
          return (
            <path
              key={s.name}
              d={s.path}
              onPointerEnter={(e) => e.pointerType === "mouse" && setSelected(s.name)}
              onClick={() => setSelected(s.name)}
              className={cn("cursor-pointer stroke-card", selected === s.name && "stroke-foreground")}
              strokeWidth={selected === s.name ? 2.5 : 1.5}
              fill={v ? `hsl(var(--primary) / ${levels[level(v.beneficiaries)]})` : "hsl(var(--muted))"}
            />
          );
        })}
        {talukaShapes.map((s) => (
          <text
            key={s.name}
            x={s.x}
            y={s.y + 4}
            textAnchor="middle"
            className={cn("pointer-events-none text-[11px] font-medium", level(of(s.name)?.beneficiaries ?? 0) >= 3 ? "fill-primary-foreground" : "fill-foreground")}
          >
            {s.name}
          </text>
        ))}
      </svg>
      <div className="text-sm">
        <h2 className="font-semibold mb-2">Beneficiaries in each taluka</h2>
        <ul className="mb-5 space-y-1.5" aria-label="Colors of the map">
          {levels.map((opacity, i) => (
            <li key={opacity} className="flex items-center gap-2 text-xs tabular-nums">
              <span className="h-4 w-6 rounded-sm border print:[print-color-adjust:exact]" style={{ background: `hsl(var(--primary) / ${opacity})` }} />
              {(i * step + (i ? 1 : 0)).toLocaleString("en-IN")} to {((i + 1) * step).toLocaleString("en-IN")}
            </li>
          ))}
        </ul>
        <div className="min-h-24 rounded-md bg-muted/50 p-4 print:hidden">
          {shown ? (
            <>
              <div className="font-semibold">{shown.taluka}</div>
              <div className="text-xs text-muted-foreground mb-2">{shown.district}</div>
              <div>{shown.beneficiaries.toLocaleString("en-IN")} beneficiaries</div>
              <div>{formatCurrency(shown.paid)} paid</div>
            </>
          ) : (
            <p className="text-muted-foreground">{selected ? `No data for ${selected} with these filters.` : "Select a taluka on the map to see its numbers."}</p>
          )}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Simplified map with approximate borders. The division between the talukas is sample data.
        </p>
      </div>
    </section>
  );
}
