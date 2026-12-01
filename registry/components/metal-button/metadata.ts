import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "metal-button",
  title: "Metal Button",
  description:
    "A button with a chrome rim whose reflections travel slowly round it, and a glint that crosses the face on hover. Plain CSS in a server component, still for reduced motion.",
  category: "motion",
  tier: "free",
  keywords: ["metal button", "chrome", "shiny button", "metallic", "cta", "liquid metal"],
  entry: "./metal-button.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { MetalButton } from "@/components/forme/metal-button/metal-button";

<MetalButton>Get Pro</MetalButton>`,
  guidance: {
    use: [
      "The one action a page is built around, like the main call to action on a pricing or landing page.",
    ],
    avoid: [
      "More than one per screen: a second metal button makes neither the main action.",
      "Dense product UI. Use the primary `Button` there.",
    ],
    accessibility: [
      "It is a real `<button>` with the usual focus ring, so keyboard and screen reader behaviour is a button's.",
      "The rim and glint layers are decorative and hidden from assistive technology.",
    ],
    motion: [
      "The rim's reflections turn slowly round it; `duration` sets one revolution, 8 seconds by default.",
      "Hover lifts the face and press sinks it instantly — only the light moves.",
      "Reduced motion holds the reflections still and drops the glint.",
    ],
  },
} satisfies FormeMetadata;
