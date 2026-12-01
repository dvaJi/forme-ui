import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "feature-voting",
  title: "Feature Voting",
  description:
    "A list of feature requests to upvote, with a status for each. Votes land at once and roll the count; the list sorts by votes when it mounts and never under the pointer.",
  category: "data-display",
  tier: "free",
  keywords: ["feature voting", "upvote", "vote tally", "roadmap", "feedback", "feature requests"],
  entry: "./feature-voting.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
