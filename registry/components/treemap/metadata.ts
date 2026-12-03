import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "treemap",
  title: "Treemap",
  description:
    "A squarified treemap for hierarchical totals: spend by service, bundle size by package. Zoom into any group with one camera move and step back out by the breadcrumb, Backspace or Escape.",
  category: "data-display",
  tier: "free",
  keywords: [
    "treemap",
    "tree map",
    "hierarchy",
    "part to whole",
    "drill down",
    "disk usage",
    "bundle size",
    "chart",
  ],
  entry: "./treemap.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "nested",
      title: "Nested groups",
      description:
        "Bundle size by package and file, two levels drawn at once with each package outlined around its files.",
    },
  ],
  usage: `import { Treemap } from "@/components/forme/treemap/treemap";

<Treemap
  label="Cloud spend by service"
  data={[
    { id: "compute", label: "Compute", children: [
      { id: "api", label: "API", value: 4200 },
      { id: "workers", label: "Workers", value: 1800 },
    ] },
    { id: "storage", label: "Storage", value: 2100 },
  ]}
/>`,
  guidance: {
    use: [
      "Showing how a total splits across a hierarchy, where the size of each part matters more than its exact value.",
      "`maxDepth={2}` to draw a second level as outlined groups, when the groups are few and large.",
    ],
    avoid: [
      "Comparing values that are close in size: areas are hard to rank by eye, and a bar chart reads more precisely.",
      "Data with negative values: they have no area, so they are dropped.",
    ],
    accessibility: [
      "Each tile is a button named with its label, value and share; arrow keys move between tiles by position, Enter zooms in, Backspace or Escape zooms out.",
      "The map is one tab stop, and focus stays inside it after a keyboard zoom.",
      "Every zoom is announced in a live region with the new level's total.",
    ],
    motion: [
      "A zoom is one camera move on the data duration: the old level scales away from the chosen tile while the new one grows out of it.",
      "Under reduced motion the new level appears at once.",
    ],
    responsive: [
      "It lays out to its own measured width, and each tile picks its label from its own size, down to no label at all.",
    ],
  },
} satisfies FormeMetadata;
