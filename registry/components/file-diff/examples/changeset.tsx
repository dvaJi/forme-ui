"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "../../badge/badge";
import { Button } from "../../button/button";
import { FileDiff } from "../file-diff";
import type { FileDiffLine } from "../file-diff";

// An agent's change across three files, as it would hand it over for review.
const files: { path: string; lines: FileDiffLine[] }[] = [
  {
    path: "billing/invoices.ts",
    lines: [
      {
        oldLine: 12,
        newLine: 12,
        content: "export function invoiceTotal(plan: Plan, days: number) {",
      },
      { type: "removed", oldLine: 13, content: "  return plan.price;" },
      { type: "added", newLine: 13, content: "  const share = days / plan.cycleDays;" },
      {
        type: "added",
        newLine: 14,
        content: "  return Math.round(plan.price * share * 100) / 100;",
      },
      { oldLine: 14, newLine: 15, content: "}" },
    ],
  },
  {
    path: "billing/plans.ts",
    lines: [
      { oldLine: 3, newLine: 3, content: "export interface Plan {" },
      { oldLine: 4, newLine: 4, content: "  price: number;" },
      { type: "added", newLine: 5, content: "  cycleDays: number;" },
      { oldLine: 5, newLine: 6, content: "}" },
    ],
  },
  {
    path: "billing/invoices.test.ts",
    lines: [
      { type: "added", newLine: 21, content: 'it("prorates an upgrade on day 10 of 30", () => {' },
      { type: "added", newLine: 22, content: "  expect(invoiceTotal(pro, 20)).toBe(13.33);" },
      { type: "added", newLine: 23, content: "});" },
    ],
  },
];

const count = (type: "added" | "removed") =>
  files.reduce((sum, file) => sum + file.lines.filter((line) => line.type === type).length, 0);

export function ChangesetExample() {
  const [decision, setDecision] = useState<"pending" | "kept" | "discarded">("pending");

  return (
    <section
      aria-label="Proposed changes"
      className="flex w-full max-w-2xl flex-col gap-3 rounded-3xl border border-border bg-card p-4 lit edge"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-body-medium text-foreground">Prorate the first invoice</p>
          <p className="text-caption-1-medium text-muted-foreground tnum">
            {files.length} files · <span className="text-success-strong">+{count("added")}</span>{" "}
            <span className="text-destructive-strong">−{count("removed")}</span>
          </p>
        </div>
        {decision === "pending" ? (
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="small"
              leadingIcon={X}
              onClick={() => setDecision("discarded")}
            >
              Discard
            </Button>
            <Button size="small" leadingIcon={Check} onClick={() => setDecision("kept")}>
              Keep all
            </Button>
          </div>
        ) : (
          <Badge variant={decision === "kept" ? "success" : "neutral"} className="animate-enter">
            {decision === "kept" ? "Changes kept" : "Changes discarded"}
          </Badge>
        )}
      </header>

      {/* The first file is open; the rest are summaries you can open in turn. */}
      <div className="flex flex-col gap-2">
        {files.map((file, index) => (
          <FileDiff
            key={file.path}
            file={file.path}
            language="ts"
            lines={file.lines}
            defaultOpen={index === 0}
            copyText={file.lines
              .filter((line) => line.type !== "removed")
              .map((line) => line.content)
              .join("\n")}
          />
        ))}
      </div>
    </section>
  );
}
