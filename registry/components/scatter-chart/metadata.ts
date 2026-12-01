import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "scatter-chart",
  title: "Scatter Chart",
  description:
    "Two measures against each other, one dot per observation, on TanStack Charts. Groups take their own colour and legend entry, an optional dashed trend line fits each group, and focus finds the nearest point by pointer or arrow keys.",
  category: "data-display",
  tier: "free",
  keywords: [
    "scatter plot",
    "scatter chart",
    "correlation",
    "regression",
    "trend line",
    "chart",
    "tanstack charts",
  ],
  entry: "./scatter-chart.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
