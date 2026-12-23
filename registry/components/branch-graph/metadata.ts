import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "branch-graph",
  title: "Branch graph",
  description:
    "A pull request's commit history, and what it becomes under a merge, a rebase or a squash. Switching strategy moves the same commits to their new places, and selecting one shows its details below.",
  category: "data-display",
  tier: "free",
  keywords: [
    "branch graph",
    "commit graph",
    "git graph",
    "pull request",
    "merge",
    "rebase",
    "squash",
    "history",
  ],
  entry: "./branch-graph.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { BranchGraph } from "@/components/forme/branch-graph/branch-graph";

<BranchGraph
  commits={commits}
  branches={[{ name: "main" }, { name: "usage-billing" }]}
  pullRequest={{ number: 1284, title: "Usage-based billing", branch: "usage-billing" }}
/>`,
  guidance: {
    use: [
      "Beside a merge button, so someone sees what each strategy does to the history before choosing one.",
      "Controlled with `strategy` and `onStrategyChange` when the choice also drives the merge itself.",
      "With `strategies` cut down to the ones the repository allows.",
    ],
    avoid: [
      "Browsing a whole repository: every commit is a mounted row, with no virtualisation or paging.",
      "Treating the hashes after a rebase, merge or squash as real; they are stand-ins, because only git can compute them.",
    ],
    accessibility: [
      "The commits are a listbox with one tab stop: the arrow keys, Home and End move the selection, and the panel below follows it.",
      "The sentence describing each strategy is a live region, so switching says what changed.",
      "Parent hashes in the panel are buttons that select that commit.",
    ],
    motion: [
      "Commits and lines travel to their new places together over 400ms, so a rebase reads as the branch being lifted and replanted.",
      "Hover and selection change instantly, and reduced motion cuts straight to the new layout.",
    ],
    responsive: [
      "It sizes to its container: the author column goes first, then the date, then the hash, all of which stay in the panel below.",
    ],
  },
} satisfies FormeMetadata;
