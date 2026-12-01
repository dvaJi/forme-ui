import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "text-reveal",
  title: "Text Reveal",
  description:
    "A headline that arrives word by word, by blur, rise or fade, the first time it scrolls into view. It plays once, the full sentence is in the accessible name from the start, and reduced motion shows the words straight away.",
  category: "motion",
  tier: "free",
  keywords: ["text reveal", "text animation", "blur in", "headline animation", "word stagger"],
  entry: "./text-reveal.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { TextReveal } from "@/components/forme/text-reveal/text-reveal";

<TextReveal as="h1" variant="blur">Components you own, not rent.</TextReveal>`,
  guidance: {
    use: ["The one headline on a page that deserves an entrance."],
    avoid: [
      "Body copy, or text that animates on every scroll — text people have to wait for is text they skip.",
    ],
    accessibility: [
      "The full sentence is in the accessibility tree from the first frame; the animated words are hidden from it.",
    ],
    motion: [
      "Words arrive one at a time the first time the heading scrolls into view, and only that once.",
      "`stagger` and `delay` set the rhythm; reduced motion shows the words at once.",
    ],
  },
} satisfies FormeMetadata;
