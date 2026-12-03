import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "action-swap",
  title: "Action Swap",
  description:
    "A button whose label and icon swap when pressed — Copy to Copied, Follow to Following, Play to Pause — blurring through, rolling up or cascading letter by letter, while its width follows on a spring. Built on Button, so every variant and size comes with it.",
  category: "buttons",
  tier: "free",
  keywords: [
    "action swap",
    "toggle button",
    "copy button",
    "label transition",
    "icon swap",
    "button animation",
  ],
  entry: "./action-swap.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "roll",
      title: "Roll",
      description: "Follow and Following rolling up through the line, in three variants and sizes.",
    },
    {
      name: "cascade",
      title: "Cascade",
      description: "A four-step label that rolls in one letter at a time on each press.",
    },
    {
      name: "icon-only",
      title: "Icon only",
      description:
        "Square Play and Mute buttons whose icon swaps and whose label becomes the accessible name.",
    },
  ],
  usage: `import { Check, Copy } from "lucide-react";
import { ActionSwap } from "@/components/forme/action-swap/action-swap";

<ActionSwap
  items={[
    { id: "copy", label: "Copy link", icon: <Copy /> },
    { id: "copied", label: "Copied", icon: <Check /> },
  ]}
/>`,
  guidance: {
    use: [
      "An action whose label says what just happened or what pressing it again will do: Copy and Copied, Follow and Following, Play and Pause.",
    ],
    avoid: [
      "On and off settings, where a Switch says the state more plainly than a changing label.",
      "Progress that takes a while; a Button with `loading` keeps its place and shows the wait.",
    ],
    accessibility: [
      "The button's name is the current label, or `ariaLabel` when an item has one; the animated layers are hidden from assistive technology.",
      "Icon-only buttons take their accessible name from the current item's label.",
    ],
    motion: [
      "The new label arrives on `spring.snappy` and the old one leaves in 150ms on the exit curve; a cascade staggers letters 25ms apart, capped at eight.",
      "A second press mid-swap redirects the spring instead of restarting it, and reduced motion swaps on the frame.",
    ],
    responsive: [
      "The label stays on one line, and the width follows a web font arriving without replaying the swap.",
    ],
  },
} satisfies FormeMetadata;
