import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "animated-badge",
  title: "Animated Badge",
  description:
    "A badge whose status and label change in place. The icon and the text roll to the new state, and the pill stretches to fit the new label instead of snapping.",
  category: "motion",
  tier: "free",
  keywords: ["animated badge", "status badge", "status pill", "deploy status", "badge transition"],
  entry: "./animated-badge.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "count",
      title: "Count",
      description:
        "An unread count that rolls with every change, with the status dot in place of an icon.",
    },
    {
      name: "cascade",
      title: "Cascade",
      description: "A small check summary whose label changes letter by letter.",
    },
  ],
  usage: `import { AnimatedBadge } from "@/components/forme/animated-badge/animated-badge";

<AnimatedBadge status={deploying ? "loading" : "success"}>
  {deploying ? "Building" : "Live"}
</AnimatedBadge>`,
  guidance: {
    use: [
      "A status that changes while someone watches it, such as a deploy, a sync or a check run.",
    ],
    avoid: [
      "A status that never changes on screen: the plain Badge does the same job with no client code.",
    ],
    accessibility: [
      "Screen readers get the plain label, not the animated copies, and the icons are hidden from them.",
      'Pass `role="status"` when a change should be announced; it is left off so a list of badges stays quiet.',
    ],
    motion: [
      "The icon and the label roll on a spring, and the pill's width follows the new label.",
      "Colour changes instantly; while loading the tint breathes and the spinner turns, and all of it stops under reduced motion.",
    ],
    responsive: ["The badge stays on one line and grows to its label."],
  },
} satisfies FormeMetadata;
