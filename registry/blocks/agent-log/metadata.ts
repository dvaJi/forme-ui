import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "agent-log",
  title: "Agent Log",
  description:
    "What an agent did, as a tree that draws itself: each step opens its own height, the guide strokes out to it, and nested results branch beneath. Pure CSS, so it is a server component.",
  category: "ai",
  tier: "free",
  keywords: ["agent", "activity log", "tool calls", "steps", "tree", "web search", "llm", "trace"],
  entry: "./agent-log.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
