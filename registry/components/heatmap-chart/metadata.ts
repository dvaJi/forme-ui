import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "heatmap-chart",
  title: "Heatmap Chart",
  description:
    "A grid of cells whose colour carries a quantity, on TanStack Charts: activity by weekday and hour, scores by team and quarter. Six steps of one hue from the sunken surface to the chart accent, optional values in the cells, and a tooltip on every cell.",
  category: "data-display",
  tier: "free",
  keywords: [
    "heatmap",
    "heat map",
    "matrix",
    "calendar",
    "activity grid",
    "chart",
    "tanstack charts",
  ],
  entry: "./heatmap-chart.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
