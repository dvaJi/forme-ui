import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "noise",
  title: "Noise",
  description:
    "Film grain over a surface, to take the digital flatness off a hero or a card and break up banding in a gradient. One small SVG noise tile with light and dark specks, so it shows on light and dark surfaces alike; rendered once, on the server.",
  category: "backgrounds",
  tier: "free",
  keywords: ["background", "noise", "grain", "film grain", "texture", "dither"],
  entry: "./noise.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Noise } from "@/components/forme/noise/noise";

<section className="relative overflow-hidden bg-card">
  <Noise />
  <h1 className="relative">…</h1>
</section>`,
  guidance: {
    use: [
      "A large flat surface, such as a hero or a closing band, that looks too clean beside photography.",
      "Over a gradient, where a little grain hides the steps between shades.",
    ],
    avoid: [
      "Behind small text: grain under 12px type makes it harder to read.",
      "Raising `opacity` until the grain is the subject; it should be felt more than seen.",
    ],
    accessibility: ["It is `aria-hidden` and never takes the pointer."],
    motion: ["It does not move."],
    responsive: [
      "The grain keeps its scale at any size; the filter fills whatever its positioned parent measures.",
    ],
  },
} satisfies FormeMetadata;
