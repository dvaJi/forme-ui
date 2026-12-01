import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "number-ticker",
  title: "Number Ticker",
  description:
    "A number that counts up when it scrolls into view and counts between values when it changes, formatted with Intl. Screen readers hear the final value once, and reduced motion skips the count.",
  category: "motion",
  tier: "free",
  keywords: ["number ticker", "count up", "animated number", "counter", "kpi animation"],
  entry: "./number-ticker.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { NumberTicker } from "@/components/forme/number-ticker/number-ticker";

<NumberTicker value={12480} format={{ notation: "compact" }} />`,
  guidance: {
    use: [
      "A headline figure that should draw the eye once, like a stat on a landing page or a KPI that just updated.",
    ],
    avoid: [
      "Tables and dense dashboards, where a dozen counting numbers would compete with each other.",
      "Values that change every second; use `NumberFlow`, which only rolls the digits that changed.",
    ],
    accessibility: [
      "The counting digits are `aria-hidden` and the final value is rendered once for screen readers, so nobody hears thirty intermediate numbers.",
    ],
    motion: [
      "It counts the first time it scrolls into view, and from the old value to the new one on every change after that.",
      "Plain `requestAnimationFrame` over `duration`, 1200ms by default; reduced motion skips straight to the value.",
    ],
  },
} satisfies FormeMetadata;
