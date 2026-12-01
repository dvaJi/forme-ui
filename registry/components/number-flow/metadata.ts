import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "number-flow",
  title: "Number Flow",
  description:
    "A number whose digits roll like an odometer when it changes, so only the digits that changed move. Formatting comes from Intl, so currency signs and separators stay put, and screen readers hear the value once.",
  category: "motion",
  tier: "free",
  keywords: ["number flow", "odometer", "rolling digits", "animated number", "price counter"],
  entry: "./number-flow.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { NumberFlow } from "@/components/forme/number-flow/number-flow";

<NumberFlow value={total} format={{ style: "currency", currency: "USD" }} />`,
  guidance: {
    use: [
      "Live figures that change in place — a price as the plan changes, a running total, a counter.",
      "Places where seeing which digits changed is the point.",
    ],
    avoid: [
      "A number that changes many times a second; it would roll constantly and read as noise.",
      "A figure that only appears once. `NumberTicker` counts up on first view instead.",
    ],
    accessibility: [
      "The rolling digits are hidden from assistive technology, and the formatted value is rendered once for it.",
    ],
    motion: [
      "Each digit is a column that slides to its value, so only the digits that changed move.",
      "Separators, currency signs and suffixes come from `Intl.formatToParts` and stay in place.",
      "Reduced motion turns the roll into a cut.",
    ],
  },
} satisfies FormeMetadata;
