import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "separator",
  title: "Separator",
  description:
    "A hairline between two things. Horizontal by default and vertical when rotated, with the vertical one stretching to fill the row it sits in so it works between buttons without a height being passed.",
  category: "layout",
  tier: "free",
  keywords: ["separator", "divider", "rule", "hairline", "shadcn separator"],
  entry: "./separator.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
