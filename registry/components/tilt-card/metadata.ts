import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "tilt-card",
  title: "Tilt Card",
  description:
    "A card that leans toward the pointer in 3D with a highlight sliding across it, then settles flat when the pointer leaves. It is driven by CSS variables with no re-renders, and it stays flat for touch and reduced motion.",
  category: "motion",
  tier: "free",
  keywords: ["tilt card", "3d card", "parallax card", "glare", "hover tilt", "product card"],
  entry: "./tilt-card.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { TiltCard } from "@/components/forme/tilt-card/tilt-card";

<TiltCard max={8} glare>
  <img src="/cover.jpg" alt="The album cover" className="rounded-2xl" />
</TiltCard>`,
  guidance: {
    use: ["A single showcase object, like a product shot, a card design or an album cover."],
    avoid: [
      "Grids of interactive cards; tilting targets are harder to click.",
      "Anything with text people need to read while it moves.",
    ],
    accessibility: ["The glare layer is decorative and hidden from assistive technology."],
    motion: [
      "Rotation and glare are custom properties set on pointer move and smoothed by a CSS transition, so tilting costs no renders.",
      "It settles back flat when the pointer leaves; `max` caps the lean in degrees.",
      "Reduced motion gives a flat card.",
    ],
    responsive: [
      "Only a mouse tilts it. Under a finger, tilting would fight the scroll, so touch gets a flat card.",
    ],
  },
} satisfies FormeMetadata;
