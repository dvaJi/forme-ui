import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "chart",
  title: "Chart",
  description:
    "The tooltip and legend every Forme chart shares: a floating panel with a colour, a name and a right-aligned value per series, and a row of swatches. Installed with any chart; use them directly to give a chart of your own the same finish.",
  category: "data-display",
  tier: "free",
  keywords: ["chart tooltip", "chart legend", "chart", "tanstack charts", "recharts"],
  entry: "./chart.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
