import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "poll",
  title: "Poll",
  description:
    "A question to vote on that turns into its results in place: bars grow to each share, the percentages roll and always total 100, and your choice is marked. Single or multiple choice, on real radios and checkboxes.",
  category: "forms",
  tier: "free",
  keywords: ["poll", "vote", "survey", "choice", "results", "generative ui", "feature poll"],
  entry: "./poll.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
