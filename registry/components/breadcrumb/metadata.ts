import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "breadcrumb",
  title: "Breadcrumb",
  description:
    "Where a page sits in the hierarchy, as a labelled nav with an ordered list and the current page marked. Separators are drawn in CSS, so a screen reader hears the path and not the slashes.",
  category: "navigation",
  tier: "free",
  keywords: ["breadcrumb", "navigation", "hierarchy", "path", "shadcn breadcrumb"],
  entry: "./breadcrumb.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
