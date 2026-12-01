import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "agent-composer",
  title: "Agent Composer",
  description:
    "The compact composer of an agent app: a rounded field with round controls flush inside, send that becomes stop in place, a light that runs round the edge while the agent works, and a status row beneath.",
  category: "ai",
  tier: "free",
  keywords: ["composer", "chat input", "prompt", "agent", "ai chat", "send", "stop generating"],
  entry: "./agent-composer.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
