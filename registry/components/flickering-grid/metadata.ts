import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "flickering-grid",
  title: "Flickering Grid",
  description:
    "A grid of small squares that brighten and dim at random, like a field of indicator lights. Drawn on one canvas, only while on screen, and still under reduced motion.",
  category: "backgrounds",
  tier: "free",
  keywords: [
    "background",
    "grid",
    "flicker",
    "canvas",
    "pixels",
    "hero background",
    "animated background",
  ],
  entry: "./flickering-grid.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { FlickeringGrid } from "@/components/forme/flickering-grid/flickering-grid";

<section className="relative overflow-hidden">
  <FlickeringGrid />
  <h1 className="relative">…</h1>
</section>`,
  guidance: {
    use: [
      "The backdrop to a hero, a pricing band or a sign-in page that wants a sense of something running.",
      '`className="text-primary"` to flicker in the accent; the colour follows the theme as it switches.',
    ],
    avoid: [
      "Product UI, where motion in the corner of the eye competes with the work.",
      "Behind dense text: the flicker draws the eye away from it.",
    ],
    accessibility: ["It is `aria-hidden` and never takes the pointer."],
    motion: [
      "Squares change at random at up to thirty frames a second, and only while the grid is on screen.",
      "Under reduced motion it draws one still frame, and still repaints when the theme changes.",
    ],
    responsive: [
      "It redraws to its own size and the screen's pixel density whenever its parent resizes.",
    ],
  },
} satisfies FormeMetadata;
