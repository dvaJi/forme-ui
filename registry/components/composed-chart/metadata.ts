import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "composed-chart",
  title: "Composed Chart",
  description:
    "Columns and a line on one axis, on TanStack Charts: volume against its target, actuals against the plan. Rounded columns side by side, the line drawn over them, and a band cursor that lists every series in the column.",
  category: "data-display",
  tier: "free",
  keywords: ["composed chart", "combo chart", "bar and line", "target", "chart", "tanstack charts"],
  entry: "./composed-chart.tsx",
  registryDependencies: ["forme-foundation"],
  // Imported for its curves; the types are what a TypeScript project needs too.
  dependencies: ["@types/d3-shape"],
} satisfies FormeMetadata;
