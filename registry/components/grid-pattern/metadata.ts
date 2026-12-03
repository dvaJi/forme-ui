import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "grid-pattern",
  title: "Grid Pattern",
  description:
    "A hairline grid behind content, with any squares you name filled in. One SVG pattern tile repeated by the browser, so it renders on the server and costs no JavaScript.",
  category: "backgrounds",
  tier: "free",
  keywords: ["background", "grid", "grid pattern", "blueprint", "graph paper", "hero background"],
  entry: "./grid-pattern.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { GridPattern } from "@/components/forme/grid-pattern/grid-pattern";

<section className="relative overflow-hidden">
  <GridPattern cells={[[3, 1], [5, 2], [8, 1]]} />
  <h1 className="relative">…</h1>
</section>`,
  guidance: {
    use: [
      "Structure behind a hero or a feature band, where a sense of precision suits the product.",
      '`dashed="4 2"` for a blueprint feel; `className="text-primary"` tints the filled squares with the accent.',
    ],
    avoid: [
      "Behind a table or a form, whose own lines would fight the grid.",
      "Animating it by hand: Animated Grid Pattern is this grid with squares that light and move.",
    ],
    accessibility: ["It is `aria-hidden` and never takes the pointer."],
    motion: ["It does not move."],
    responsive: [
      "It fills its nearest positioned parent at any size; squares keep their size rather than scaling, so filled cells near the edge may fall outside a narrow frame.",
    ],
  },
} satisfies FormeMetadata;
