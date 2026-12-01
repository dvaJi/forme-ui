import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "agent-research-chat",
  title: "Agent Research Chat",
  description:
    "A research agent that shows its working: a plan that ticks itself off, a log of sources branching in, an approval that pauses the run before it queries production, and an answer with inline citations.",
  category: "ai",
  tier: "free",
  keywords: [
    "research agent",
    "citations",
    "human in the loop",
    "tool approval",
    "perplexity",
    "deep research",
  ],
  entry: "./agent-research-chat.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
