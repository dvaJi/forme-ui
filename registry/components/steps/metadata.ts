import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "steps",
  title: "Steps",
  description:
    "Progress through a fixed sequence, horizontal or vertical, with complete, current and upcoming states and a connector that fills as you go. Collapses to vertical on narrow screens.",
  category: "navigation",
  tier: "free",
  keywords: ["steps", "stepper", "wizard", "progress", "onboarding", "checkout steps"],
  entry: "./steps.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
