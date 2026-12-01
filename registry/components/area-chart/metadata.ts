import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "area-chart",
  title: "Area Chart",
  description:
    "A line or area chart in plain SVG with no chart library. A crosshair snaps to the nearest point and lists every series, arrow keys walk it, round tick values, a legend from two series up, and a hidden table so screen readers get the numbers.",
  category: "data-display",
  tier: "free",
  keywords: ["area chart", "line chart", "chart", "time series", "graph", "recharts alternative"],
  entry: "./area-chart.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
