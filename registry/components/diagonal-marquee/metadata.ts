import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "diagonal-marquee",
  title: "Diagonal Marquee",
  description:
    "A tilted wall of images in rows that scroll forever, alternating direction, for a portfolio, a showcase or the backdrop to a hero. It pauses on hover, screen readers hear each image once, and reduced motion holds it still. Pure CSS.",
  category: "motion",
  tier: "free",
  keywords: [
    "marquee",
    "diagonal",
    "carousel",
    "image wall",
    "gallery",
    "showcase",
    "hero background",
    "infinite scroll",
  ],
  entry: "./diagonal-marquee.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { DiagonalMarquee } from "@/components/forme/diagonal-marquee/diagonal-marquee";

<DiagonalMarquee
  label="Recent work"
  items={[
    { src: "/work/coast.webp", alt: "Cliffs above a turquoise cove" },
    { src: "/work/dunes.webp", alt: "Wind-carved dunes at dusk" },
  ]}
/>`,
  guidance: {
    use: [
      "A portfolio or showcase where the impression of volume matters more than any single image.",
      "The backdrop to a hero: pass the headline as children and it sits over the centre of the wall.",
    ],
    avoid: [
      "Images someone needs to inspect or click: use a gallery or a lightbox, which hold still.",
      "Product UI. Motion for its own sake belongs to the marketing canvas.",
    ],
    accessibility: [
      "The moving wall is hidden from assistive technology; the images are read once, as a list of their `alt` text, under the region's `label`.",
      "Anything passed as children stays interactive and in the reading order.",
    ],
    motion: [
      "Each row slides two copies of its track by exactly one copy, so the loop has no seam; rows run at slightly different speeds so the wall never moves in step.",
      "It pauses while the pointer is over the wall, and under reduced motion it stands still, tilted.",
    ],
    responsive: [
      "Tiles and gaps step up when the component itself is at least 48rem wide, and the wall is oversized so its ends never show at any width.",
    ],
  },
} satisfies FormeMetadata;
