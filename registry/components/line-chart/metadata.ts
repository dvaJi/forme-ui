import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "line-chart",
  title: "Line Chart",
  description:
    "One or more series over an ordered axis on TanStack Charts, as smooth lines or as areas that fade to their baseline. A dashed cursor snaps to the nearest x from anywhere in the plot, the tooltip lists every series there, and areas can stack.",
  category: "data-display",
  tier: "free",
  keywords: [
    "line chart",
    "area chart",
    "time series",
    "trend",
    "gradient",
    "chart",
    "tanstack charts",
    "recharts alternative",
  ],
  entry: "./line-chart.tsx",
  registryDependencies: ["forme-foundation"],
  // Imported for its curves; the types are what a TypeScript project needs too.
  dependencies: ["@types/d3-shape"],
} satisfies FormeMetadata;
