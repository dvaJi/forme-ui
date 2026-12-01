import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "bar-chart",
  title: "Bar Chart",
  description:
    "A single or grouped column chart in plain SVG. Columns are capped at 24px with rounded tops and 2px gaps, the hovered category lifts while the rest recede, arrow keys read each category, and a hidden table carries every value.",
  category: "data-display",
  tier: "free",
  keywords: ["bar chart", "column chart", "grouped bars", "chart", "graph", "histogram"],
  entry: "./bar-chart.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
