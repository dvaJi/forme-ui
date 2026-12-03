import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "spotlight",
  title: "Spotlight",
  description:
    "A soft light that follows the pointer across a section and drifts back to rest when it leaves. It moves without re-rendering React, and stays at rest on touch and under reduced motion.",
  category: "backgrounds",
  tier: "free",
  keywords: [
    "background",
    "spotlight",
    "cursor glow",
    "pointer follow",
    "hover light",
    "hero background",
  ],
  entry: "./spotlight.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Spotlight } from "@/components/forme/spotlight/spotlight";

<section className="relative overflow-hidden">
  <Spotlight />
  <h1 className="relative">…</h1>
</section>`,
  guidance: {
    use: [
      "A hero, a pricing band or a feature grid, where a light under the pointer makes a flat surface feel present.",
      "Layered over Grid Pattern or Dot Pattern, so the light picks the texture out where the pointer is.",
    ],
    avoid: [
      "Product UI, where a light trailing the pointer competes with hover states that mean something.",
      "More than one per section: it listens on its parent, and two lights chasing one pointer read as a bug.",
    ],
    accessibility: [
      "It is `aria-hidden` and never takes the pointer, so every control under it works as before.",
    ],
    motion: [
      "The light eases after the pointer with a short trail and drifts back to rest when the pointer leaves.",
      "On touch, which has no hover, and under reduced motion it stays at rest.",
    ],
    responsive: [
      "Its position is a percentage of the parent, so a resize never strands it; lower `size` for a small surface.",
    ],
  },
} satisfies FormeMetadata;
