"use client";

import { useEffect, useState } from "react";

import { Button } from "../button/button";
import { FileDiff } from "./file-diff";
import type { FileDiffLine } from "./file-diff";

const change: FileDiffLine[] = [
  { oldLine: 12, newLine: 12, content: "export function invoiceTotal(plan: Plan, days: number) {" },
  { type: "removed", oldLine: 13, content: "  return plan.price;" },
  { type: "added", newLine: 13, content: "  // Bill only the part of the cycle that is left." },
  { type: "added", newLine: 14, content: "  const share = days / plan.cycleDays;" },
  { type: "added", newLine: 15, content: "  return Math.round(plan.price * share * 100) / 100;" },
  { oldLine: 14, newLine: 16, content: "}" },
];

export function FileDiffDemo() {
  const [shown, setShown] = useState(0);
  const streaming = shown < change.length;

  useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => setShown((count) => count + 1), 450);
    return () => clearInterval(timer);
  }, [streaming]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <FileDiff
        file="billing/invoices.ts"
        language="ts"
        lines={change.slice(0, shown)}
        streaming={streaming}
        copyText={change.map((line) => line.content).join("\n")}
      />
      <FileDiff
        file="billing/plans.ts"
        language="ts"
        defaultOpen={false}
        lines={[
          { oldLine: 3, newLine: 3, content: "export interface Plan {" },
          { type: "added", newLine: 4, content: "  cycleDays: number;" },
          { oldLine: 4, newLine: 5, content: "}" },
        ]}
      />
      <Button variant="secondary" size="small" className="self-start" onClick={() => setShown(0)}>
        Apply it again
      </Button>
    </div>
  );
}
