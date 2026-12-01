import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "spotlight-card",
  title: "Spotlight Card",
  description:
    "A card lit by the pointer: a soft wash follows the cursor and the nearest stretch of border catches the light. Tracked through CSS variables, so it never re-renders, and keyboard focus inside lights it too.",
  category: "motion",
  tier: "free",
  keywords: [
    "spotlight card",
    "glow card",
    "hover effect",
    "border glow",
    "feature card",
    "magic card",
  ],
  entry: "./spotlight-card.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { SpotlightCard } from "@/components/forme/spotlight-card/spotlight-card";

<div className="grid gap-4 sm:grid-cols-3">
  {features.map((feature) => (
    <SpotlightCard key={feature.title} className="p-5">
      <h3>{feature.title}</h3>
    </SpotlightCard>
  ))}
</div>`,
  guidance: {
    use: [
      "Grids of feature or pricing cards on a marketing page, where the light ties the grid into one surface.",
    ],
    avoid: ["Cards in product UI that people scan quickly; the wash competes with the content."],
    accessibility: [
      "With keyboard focus inside, the rim lights from the centre, so focus is never quieter than hover.",
      "The light is decoration only; nothing is hidden behind the hover.",
    ],
    motion: [
      "The pointer's position is written to two custom properties, not React state, so following it costs no renders.",
    ],
    responsive: ["Touch input is ignored: on a phone it is simply a card."],
  },
} satisfies FormeMetadata;
