import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "progress",
  title: "Progress",
  description:
    "A determinate progress bar with its label and value, both announced to a screen reader by the Base UI parts rather than by hand-written aria attributes. A null value renders as indeterminate and dims the track so it reads as waiting.",
  category: "feedback",
  tier: "free",
  keywords: ["progress", "loading", "bar", "indeterminate", "shadcn progress"],
  entry: "./progress.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
