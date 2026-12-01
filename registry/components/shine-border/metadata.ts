import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "shine-border",
  title: "Shine Border",
  description:
    "A border with light running around it, for the one card or call to action that should be found first. A meteor of light with a fading tail, in any shape, pill included. Pure CSS in a server component, and it holds still for reduced motion.",
  category: "motion",
  tier: "free",
  keywords: ["shine border", "animated border", "border beam", "glow border", "pricing card"],
  entry: "./shine-border.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { ShineBorder } from "@/components/forme/shine-border/shine-border";

<ShineBorder className="rounded-3xl">
  <PricingPlan recommended />
</ShineBorder>`,
  guidance: {
    use: [
      "The one element a reader should find first, like the recommended plan or the primary call to action.",
    ],
    avoid: [
      "Several on one page. A beam only works when it is the only thing moving.",
      "Status. A moving border is not an error or a warning; use the status colours.",
    ],
    accessibility: [
      "The beam is a decorative layer hidden from assistive technology; the content inside is untouched.",
    ],
    motion: [
      "The beam turns by animating a conic gradient's start angle, so it follows any shape, a pill included, with no JavaScript.",
      "Reduced motion holds the beam still, leaving a lit border.",
    ],
  },
} satisfies FormeMetadata;
