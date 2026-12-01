import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "stacked-bar-chart",
  title: "Stacked Bar Chart",
  description:
    "Bars split into the parts that make them up, on TanStack Charts. Layers keep the order you give them in every bar, `percent` compares the mix instead of the totals, and focus groups a whole bar so the tooltip lists every layer.",
  category: "data-display",
  tier: "free",
  keywords: [
    "stacked bar",
    "stacked column",
    "composition",
    "part to whole",
    "100% stacked",
    "chart",
    "tanstack charts",
  ],
  entry: "./stacked-bar-chart.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
