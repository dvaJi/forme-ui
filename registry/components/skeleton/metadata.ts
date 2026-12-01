import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "skeleton",
  title: "Skeleton",
  description:
    "A placeholder shaped like the content that is loading, with a single travelling shimmer. Hidden from screen readers, so the loading region announces itself once.",
  category: "feedback",
  tier: "free",
  keywords: ["skeleton", "loading", "placeholder", "shimmer", "suspense fallback"],
  entry: "./skeleton.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
