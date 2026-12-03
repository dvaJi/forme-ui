import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "dot-pattern",
  title: "Dot Pattern",
  description:
    "A field of dots behind content, faded towards the edges. One SVG pattern tile repeated by the browser, so it renders on the server and costs no JavaScript.",
  category: "backgrounds",
  tier: "free",
  keywords: ["background", "dots", "dot grid", "pattern", "texture", "hero background"],
  entry: "./dot-pattern.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { DotPattern } from "@/components/forme/dot-pattern/dot-pattern";

<section className="relative overflow-hidden">
  <DotPattern />
  <h1 className="relative">…</h1>
</section>`,
  guidance: {
    use: [
      "A quiet texture behind a hero, an empty state or a feature tile, where the surface would otherwise read as blank.",
      '`className="text-primary/40"` to tint the dots with the accent on a marketing surface.',
    ],
    avoid: [
      "Behind dense text or a data table: texture under small type costs legibility.",
      "Stacking it with another background on the same surface; one texture per region.",
    ],
    accessibility: [
      "It is `aria-hidden` and never takes the pointer, so nothing behind or above it changes for anyone.",
    ],
    motion: ["It does not move."],
    responsive: [
      "It fills its nearest positioned parent at any size; the dots keep their spacing rather than scaling.",
    ],
  },
} satisfies FormeMetadata;
