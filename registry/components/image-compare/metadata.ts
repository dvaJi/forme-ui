import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "image-compare",
  title: "Image Compare",
  description:
    "Two images split by a divider you drag from anywhere on the image: before and after, design and build, light and dark. To assistive technology the divider is a real slider, with arrow, Page and Home/End keys.",
  category: "data-display",
  tier: "free",
  keywords: ["image compare", "before after", "comparison slider", "image slider", "photo editor"],
  entry: "./image-compare.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
