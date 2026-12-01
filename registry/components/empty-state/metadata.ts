import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "empty-state",
  title: "Empty State",
  description:
    "What a list, table or page shows before it has anything in it: a stacked icon, a title, one sentence and the next action. So an empty screen reads as a start rather than an error.",
  category: "feedback",
  tier: "free",
  keywords: ["empty state", "blank slate", "zero state", "no results", "onboarding"],
  entry: "./empty-state.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
