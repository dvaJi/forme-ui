import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "stat",
  title: "Stat",
  description:
    "A metric card with the value, a coloured change against the last period and a sparkline drawn as plain SVG on the server. Says which direction is good, so falling latency reads green.",
  category: "data-display",
  tier: "free",
  keywords: ["stat", "metric", "kpi", "sparkline", "dashboard card", "trend"],
  entry: "./stat.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
