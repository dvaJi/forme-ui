import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "histogram-chart",
  title: "Histogram Chart",
  description:
    "How a set of measurements is distributed, on TanStack Charts. Bins are computed with round edges, the tooltip names each range and its count, and dashed markers put a median or p95 right on the shape.",
  category: "data-display",
  tier: "free",
  keywords: [
    "histogram",
    "distribution",
    "latency",
    "percentile",
    "frequency",
    "chart",
    "tanstack charts",
  ],
  entry: "./histogram-chart.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
