import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "loader",
  title: "Loader",
  description:
    "Eight loading indicators — ring, dots, bars, a dot-grid wave and orbit, a terminal braille spinner, a figure-eight comet and sparkles. Pure CSS in a server component, sized in em and coloured by currentColor, with a still frame under reduced motion.",
  category: "feedback",
  tier: "free",
  keywords: ["loader", "spinner", "loading", "progress", "activity indicator", "thinking"],
  entry: "./loader.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
