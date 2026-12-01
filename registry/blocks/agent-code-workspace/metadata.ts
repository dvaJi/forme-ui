import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "agent-code-workspace",
  title: "Agent Code Workspace",
  description:
    "A coding agent at work: the conversation with its step log and test run on the left, and on the right the changed files as streaming diffs and the new file being written. One view at a time on a phone.",
  category: "ai",
  tier: "free",
  keywords: ["coding agent", "code generation", "diff", "ai ide", "cursor", "copilot", "workspace"],
  entry: "./agent-code-workspace.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
