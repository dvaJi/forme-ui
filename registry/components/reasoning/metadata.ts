import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "reasoning",
  title: "Reasoning",
  description:
    "A model's visible thinking that opens while it thinks and folds away when the answer arrives, with a live timer and a 'Thought for 4s' summary. Once the reader opens or closes it, it stays where they left it.",
  category: "feedback",
  tier: "free",
  keywords: ["reasoning", "thinking", "chain of thought", "ai", "llm", "collapsible"],
  entry: "./reasoning.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
