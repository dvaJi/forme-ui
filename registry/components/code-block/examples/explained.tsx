"use client";

import { useState } from "react";

import { cn } from "../../../lib/cn";
import { CodeBlock } from "../code-block";

const code = `export function invoiceTotal(plan: Plan, days: number) {
  if (days <= 0) return 0;
  const share = days / plan.cycleDays;
  const amount = plan.price * share;
  return Math.round(amount * 100) / 100;
}`;

// Each note points at the lines it explains; choosing one marks them.
const notes = [
  {
    lines: [2],
    text: "A cycle that has already ended costs nothing, so there is no negative invoice.",
  },
  {
    lines: [3, 4],
    text: "The share of the cycle left, times the price: what the customer actually uses.",
  },
  {
    lines: [5],
    text: "Rounded to the cent last, so the rounding happens once, not at every step.",
  },
];

export function ExplainedExample() {
  const [active, setActive] = useState(1);

  return (
    <div className="grid w-full max-w-3xl gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <CodeBlock
        code={code}
        language="ts"
        filename="billing/invoices.ts"
        lineNumbers
        highlightLines={notes[active]!.lines}
      />
      <ol className="flex flex-col gap-1.5">
        {notes.map((note, index) => (
          <li key={note.text}>
            <button
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={cn(
                "flex w-full cursor-pointer gap-2.5 rounded-xl border p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
                index === active
                  ? "border-primary bg-brand-subtle"
                  : "border-border bg-card hover:border-control-border-hover",
              )}
            >
              <span
                className={cn(
                  "shrink-0 font-mono text-caption-1-medium tnum",
                  index === active ? "text-brand-strong" : "text-muted-foreground",
                )}
              >
                L{note.lines.join("–")}
              </span>
              <span className="text-body-2-regular text-foreground">{note.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
