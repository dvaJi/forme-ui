import { CodeBlock } from "../code-block";

// A diff is code with a marker in front of each line: `diff` moves the marker
// into the gutter and tints the line, and the rest still highlights as ts.
const change = `export function prorate(plan: Plan, days: number) {
-  return plan.price;
+  const share = days / plan.cycleDays;
+  return Math.round(plan.price * share);
 }`;

export function DiffExample() {
  return (
    <CodeBlock
      code={change}
      language="ts"
      filename="billing/plans.ts"
      diff
      className="w-full max-w-xl"
    />
  );
}
