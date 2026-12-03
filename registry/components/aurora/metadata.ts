import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "aurora",
  title: "Aurora",
  description:
    "Aurora curtains hanging from the top of a section: crisp hems that fold as they drift, rays sliding along them, colour rising from the hem, and stars on a dark theme. A WebGL shader in the theme's own colours, for the marketing hero and closing band.",
  category: "backgrounds",
  tier: "free",
  keywords: [
    "background",
    "aurora",
    "northern lights",
    "webgl",
    "shader",
    "gradient",
    "glow",
    "hero background",
    "animated background",
  ],
  entry: "./aurora.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Aurora } from "@/components/forme/aurora/aurora";

<section className="relative overflow-hidden">
  <Aurora />
  <h1 className="relative">…</h1>
</section>`,
  guidance: {
    use: [
      "The marketing hero and the closing band: the two places Forme lets colour glow.",
      '`colors={["var(--chart-2)", "var(--chart-6)", "var(--primary)"]}` for a colder sky; `stars={false}` for the curtains alone.',
    ],
    avoid: [
      "Product UI. Glow is atmosphere, and atmosphere stays on the marketing canvas.",
      "Behind small text near the top edge, where the light is strongest; set the headline lower or on a surface.",
    ],
    accessibility: ["It is `aria-hidden` and never takes the pointer."],
    motion: [
      "Three curtains drift and fold at their own pace, so the sky never visibly repeats; it draws only while on screen, at most thirty frames a second.",
      "Under reduced motion it holds one still frame, and still follows a theme switch.",
    ],
    responsive: [
      "It draws to its own size, with the pixel count capped so a full-screen hero stays cheap; a soft CSS glow stands in until WebGL is ready, and wherever it is missing.",
    ],
  },
} satisfies FormeMetadata;
