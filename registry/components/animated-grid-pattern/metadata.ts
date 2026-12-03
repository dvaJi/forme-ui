import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "animated-grid-pattern",
  title: "Animated Grid Pattern",
  description:
    "A hairline grid where a few squares light up and go out, each reappearing somewhere else. CSS keyframes on SVG, faded towards the edges, and only the grid under reduced motion.",
  category: "backgrounds",
  tier: "free",
  keywords: [
    "background",
    "grid",
    "grid pattern",
    "animated background",
    "squares",
    "hero background",
  ],
  entry: "./animated-grid-pattern.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { AnimatedGridPattern } from "@/components/forme/animated-grid-pattern/animated-grid-pattern";

<section className="relative overflow-hidden">
  <AnimatedGridPattern />
  <h1 className="relative">…</h1>
</section>`,
  guidance: {
    use: [
      "Quiet activity behind a hero or a feature band, where the grid also gives the surface structure.",
      '`dashed="4 2"` for a blueprint feel, or `count={0}` for a still grid.',
    ],
    avoid: [
      "Product UI, where motion in the corner of the eye competes with the work.",
      "Small surfaces: below a few rows of squares the pattern reads as noise.",
    ],
    accessibility: ["It is `aria-hidden` and never takes the pointer."],
    motion: [
      "Each square fades in and out once and then moves; the first runs are staggered so the squares never light together.",
      "Under reduced motion only the grid is drawn.",
    ],
    responsive: ["It measures its own size and keeps the squares inside the grid as it resizes."],
  },
} satisfies FormeMetadata;
