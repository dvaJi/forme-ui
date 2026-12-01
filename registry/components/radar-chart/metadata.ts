import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "radar-chart",
  title: "Radar Chart",
  description:
    "Several measures on one shape for comparing a few profiles, on TanStack Charts. Every spoke shares one scale from zero, the grid is a polygon, and focus picks a whole spoke so the tooltip lists every profile on it.",
  category: "data-display",
  tier: "free",
  keywords: [
    "radar chart",
    "spider chart",
    "polar",
    "comparison",
    "profile",
    "chart",
    "tanstack charts",
  ],
  entry: "./radar-chart.tsx",
  registryDependencies: ["forme-foundation"],
  // Imported for its closed curve; the types are what a TypeScript project needs too.
  dependencies: ["@types/d3-shape"],
} satisfies FormeMetadata;
