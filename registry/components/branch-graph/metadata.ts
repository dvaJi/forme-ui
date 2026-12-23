import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "branch-graph",
  title: "Branch graph",
  description:
    "A git commit history as an animated graph: commits sit in lanes, edges draw between parent and child, and four previews — before, merge, rebase, squash — show how a pull request lands. Hover or arrow through the history for details.",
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
  branches={[{ name: "main" }, { name: "feat/checkout" }]}
  pullRequest={{ number: 482, title: "Checkout redesign", branch: "feat/checkout" }}
/>`,
  guidance: {
    use: [
      "Showing what a merge strategy actually does before someone picks one — the four previews are the same commits rearranged, so the difference is visible rather than explained.",
      "A controlled `strategy` with `onStrategyChange` when the chosen strategy drives real work, like a merge button's confirmation.",
      "`accent` to tie the base branch's lane to a product colour; it names one lane, not the whole graph.",
    ],
    avoid: [
      "Hundreds of commits. The graph lays out every row at a fixed 44px and animates each one, so past about a screenful the history stops being readable.",
      "Reading a commit as a merge when it only has one parent: the ring on the node is derived from `parents`, not from the branch name.",
    ],
    accessibility: [
      "The list is a listbox with an active descendant: the arrow keys, Home, End and Escape move and clear the card, and each option names its commit, hash, author, date and stats.",
      "Strategy changes are announced in a live region with the new layout's summary, so the meaning of the change is spoken, not just the button state.",
      "Touch has no hover, so tapping a commit pins its card and tapping elsewhere clears it.",
      "Reduced motion and `speed={0}` cut straight to each layout; nothing is lost, only the travel between layouts.",
    ],
    motion: [
      "Commits fly between lanes on an eased curve that lifts, travels, then settles; a squash absorbs branch commits and a switch away emits them again.",
      "Edges draw with a stroke dash from the parent's row, so the line arrives with its commit rather than appearing whole.",
      "A rebase flashes each rewritten hash to the base colour; idle autoplay waits 2.6s after each settle and stops for good once the reader interacts.",
    ],
    responsive: [
      "The graph is a size container: below about 672px the date column goes, below 512px the author avatar, and below 384px the hash, leaving just the message.",
      "The graph needs width for its lanes: the gutter is 44px for the first lane plus 18px for each extra lane, so a narrow container gives most of its width to the rows.",
    ],
  },
} satisfies FormeMetadata;
