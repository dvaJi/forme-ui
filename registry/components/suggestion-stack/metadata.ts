import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "suggestion-stack",
  title: "Suggestion Stack",
  description:
    "An agent's suggestions as a stack of cards, decided one at a time: apply or skip, or drag the card either way. The next ones peek out behind, and checks show as a split bar.",
  category: "data-display",
  tier: "free",
  keywords: ["suggestions", "card stack", "swipe", "agent", "code review", "generative ui", "ai"],
  entry: "./suggestion-stack.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
