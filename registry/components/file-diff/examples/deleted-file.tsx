import { FileDiff } from "../file-diff";
import type { FileDiffLine } from "../file-diff";

// A file removed outright: every line is removed, numbered on the old side only.
const removed: FileDiffLine[] = [
  "/** @deprecated Use invoiceTotal, which prorates. */",
  "export function legacyTotal(plan: Plan) {",
  "  return plan.price;",
  "}",
].map((content, index) => ({ type: "removed", oldLine: index + 1, content }));

export function DeletedFileExample() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <p className="text-body-2-regular text-muted-foreground">
        Nothing imports <code className="rounded-sm bg-muted px-1">legacyTotal</code> any more, so I
        removed the file.
      </p>
      <FileDiff file="billing/legacy-total.ts" language="ts" lines={removed} />
    </div>
  );
}
