import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "citations",
  title: "Citations",
  description:
    "Sources for an AI answer: numbered inline markers that preview their source on hover or focus, and a Sources line with stacked favicons that opens into the numbered list.",
  category: "data-display",
  tier: "free",
  keywords: [
    "citations",
    "sources",
    "references",
    "footnotes",
    "ai answer",
    "search",
    "perplexity",
  ],
  entry: "./citations.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "sources-list",
      title: "Answer with sources",
      description:
        "A research answer with inline citations, a stack of favicons for how many places it drew on, and the full list beneath.",
    },
  ],
} satisfies FormeMetadata;
