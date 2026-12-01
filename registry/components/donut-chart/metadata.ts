import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "donut-chart",
  title: "Donut Chart",
  description:
    "Part of a whole as a ring with the total in the centre. The legend is a list of buttons with values and percentages, and hovering or tabbing through it lifts the slice and shows its value in the middle.",
  category: "data-display",
  tier: "free",
  keywords: ["donut chart", "pie chart", "ring chart", "breakdown", "share", "chart"],
  entry: "./donut-chart.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
