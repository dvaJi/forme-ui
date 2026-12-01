import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "text-morph",
  title: "Text Morph",
  description:
    "A short label that morphs into the next in place: shared letters glide, new ones sharpen in, removed ones blur away, and the width follows on a spring so the layout around it never jumps. Letters are split as a reader sees them, so emoji and accents move whole.",
  category: "motion",
  tier: "free",
  keywords: [
    "text morph",
    "label transition",
    "status text",
    "button label",
    "letter animation",
    "shared layout",
  ],
  entry: "./text-morph.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { TextMorph } from "@/components/forme/text-morph/text-morph";

<Button onClick={publish}>
  <TextMorph>{publishing ? "Publishing" : "Publish"}</TextMorph>
</Button>`,
  guidance: {
    use: [
      "A status word or button label that changes a few letters at a time: Publish, Publishing, Published; Follow, Following.",
    ],
    avoid: [
      "Sentences or labels that wrap: it stays on one line, and a long morph is motion people wait for.",
      "Numbers that tick; `NumberFlow` rolls digits in place instead.",
    ],
    accessibility: [
      "The plain text is in the accessibility tree and the animated letters are hidden from it.",
      'Pass `aria-live="polite"` when the change itself should be announced, as for a save status.',
    ],
    motion: [
      "Shared letters glide on `spring.snappy`; new letters fade, rise and sharpen in over 200ms, 30ms apart and capped at six; leaving letters clear in 150ms on the exit curve.",
      "Reduced motion swaps the label and the width on the frame.",
    ],
    responsive: [
      "A web font arriving or a responsive font size resizes the frame directly, without replaying a morph.",
    ],
  },
} satisfies FormeMetadata;
