import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "radial-bar-chart",
  title: "Radial Bar Chart",
  description:
    "Concentric rings that sweep round to their value over a faint track, on TanStack Charts: usage against plan limits, progress toward several goals. Rounded ends, an open middle, and every value printed in the legend.",
  category: "data-display",
  tier: "free",
  keywords: [
    "radial bar",
    "radial chart",
    "gauge",
    "progress ring",
    "usage",
    "chart",
    "tanstack charts",
  ],
  entry: "./radial-bar-chart.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
