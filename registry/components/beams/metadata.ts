import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "beams",
  title: "Beams",
  description:
    "Shafts of light fanning down from a glow above the section, each brightening, pulsing and dimming on its own cycle through drifting dust. A WebGL shader in the theme's own colours, for the marketing hero and closing band.",
  category: "backgrounds",
  tier: "free",
  keywords: [
    "background",
    "beams",
    "light beams",
    "light rays",
    "god rays",
    "webgl",
    "shader",
    "hero background",
    "animated background",
  ],
  entry: "./beams.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Beams } from "@/components/forme/beams/beams";

<section className="relative overflow-hidden">
  <Beams />
  <h1 className="relative">…</h1>
</section>`,
  guidance: {
    use: [
      "The marketing hero and the closing band, the two places Forme lets colour glow, with the headline set below the source.",
      "`spread={0.6}` for a narrow spotlight cone, `spread={1.6}` and `count={30}` for a wide spray.",
    ],
    avoid: [
      "Product UI. Glow is atmosphere, and atmosphere stays on the marketing canvas.",
      "Pairing it with Aurora on one surface: two light sources fight, and neither reads.",
    ],
    accessibility: ["It is `aria-hidden` and never takes the pointer."],
    motion: [
      "Each beam brightens, holds, dims and rests on its own cycle while light pulses down it, so a few are always lit and never all at once; it draws only while on screen, at most thirty frames a second.",
      "Under reduced motion it holds one still frame, and still follows a theme switch.",
    ],
    responsive: [
      "Beams are angles from the source, so the fan keeps its shape at any width; a soft CSS glow stands in until WebGL is ready, and wherever it is missing.",
    ],
  },
} satisfies FormeMetadata;
