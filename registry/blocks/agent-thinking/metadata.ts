import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "agent-thinking",
  title: "Agent Thinking",
  description:
    "The line above a chat composer while an agent works: a loader, the current activity under a sweep of light, an elapsed timer and a Stop button. Each new activity becomes a timed step you can unfold, and it finishes as “Worked for 14.2s”.",
  category: "ai",
  tier: "free",
  keywords: ["agent", "thinking", "ai status", "loading state", "chain of thought", "steps", "llm"],
  entry: "./agent-thinking.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
