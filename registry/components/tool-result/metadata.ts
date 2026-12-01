import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "tool-result",
  title: "Tool Result",
  description:
    "One agent tool call and its output: a Trace line that summarises what ran and how it went, over output that follows a running call and folds away when it finishes, with copy and run again.",
  category: "data-display",
  tier: "free",
  keywords: ["tool call", "function call", "agent", "terminal output", "logs", "mcp", "llm"],
  entry: "./tool-result.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "retry",
      title: "Failed, then retried",
      description:
        "A request that times out shows its error and status, and Run again makes a second call that succeeds.",
    },
    {
      name: "search-results",
      title: "Custom result",
      description:
        "A custom kind with its own icon and children: the documents a docs search returned, as links.",
    },
  ],
} satisfies FormeMetadata;
