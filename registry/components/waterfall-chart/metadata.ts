import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "waterfall-chart",
  title: "Waterfall Chart",
  description:
    "How a starting amount becomes a final one, on TanStack Charts: revenue bridged through new business and churn, a budget through its line items. Each change floats from where the last ended, gains and losses in their own hues, with a closing total.",
  category: "data-display",
  tier: "free",
  keywords: [
    "waterfall chart",
    "bridge chart",
    "variance",
    "mrr",
    "change",
    "chart",
    "tanstack charts",
  ],
  entry: "./waterfall-chart.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
