import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "tool-approval",
  title: "Tool Approval",
  description:
    "An agent asking before it acts: the question first, its arguments one click below, and Allow once, Always allow and Deny in a footer that folds away once answered, leaving a record of the outcome.",
  category: "data-display",
  tier: "free",
  keywords: ["approval", "human in the loop", "permission", "tool call", "agent", "confirm", "mcp"],
  entry: "./tool-approval.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
