import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "segmented-control",
  title: "Segmented Control",
  description:
    "A row of mutually exclusive options whose selected pill moves between them on a spring. It behaves as a radio group, with one tab stop and arrow keys that move the selection, and reduced motion turns the spring into a cut.",
  category: "motion",
  tier: "free",
  keywords: [
    "segmented control",
    "toggle",
    "tabs",
    "radio group",
    "view switcher",
    "animated tabs",
  ],
  entry: "./segmented-control.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { SegmentedControl } from "@/components/forme/segmented-control/segmented-control";

<SegmentedControl
  label="Range"
  defaultValue="week"
  options={[
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
  ]}
/>`,
  guidance: {
    use: [
      "Two to five mutually exclusive views of the same content: Day, Week, Month or List, Board.",
    ],
    avoid: [
      "Options that lead to different pages or panels with their own content — use `Tabs`.",
      "More than five options, or long labels; use a `Select`.",
    ],
    accessibility: [
      "It is a radio group: one tab stop, and the arrow keys move and select.",
      "An option whose label is only an icon needs its own `aria-label`.",
    ],
    motion: [
      "The selected pill travels between options on a shared layout spring, which says “the same control, a new value”.",
      "Reduced motion turns the spring into a cut.",
    ],
  },
} satisfies FormeMetadata;
