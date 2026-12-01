import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "collapsible",
  title: "Collapsible",
  description:
    "A section that opens and closes: a trigger, a panel, and a chevron that turns. The height is a CSS transition over the height Base UI measures, so the content inside keeps its own layout instead of being reflowed by a wrapper.",
  category: "layout",
  tier: "free",
  keywords: ["collapsible", "disclosure", "accordion", "expand", "details", "faq", "show more"],
  entry: "./collapsible.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["@base-ui/react", "lucide-react"],
  usage: `import {
  Collapsible,
  CollapsibleIndicator,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/components/forme/collapsible/collapsible";

<Collapsible>
  <CollapsibleTrigger>
    What happens when a component is updated?
    <CollapsibleIndicator />
  </CollapsibleTrigger>
  <CollapsiblePanel>You pull the new source when you want it.</CollapsiblePanel>
</Collapsible>`,
  guidance: {
    use: [
      "One section that hides detail until it is asked for: a FAQ answer, an advanced settings block, a long description.",
      "Several independent sections, stacked. Each owns its state, so more than one can be open at once.",
    ],
    avoid: [
      "A set where only one may be open — that is an `Accordion`, which coordinates them.",
      "Content that should always be visible; hiding one line behind a click costs more than it saves.",
    ],
    accessibility: [
      "The trigger is a real `<button>` with `aria-expanded` and `aria-controls`, so it is reachable and announced by the browser.",
      "The panel unmounts when closed, keeping hidden content out of the tab order and out of find-in-page; `keepMounted` or `hiddenUntilFound` change that trade deliberately.",
    ],
    motion: [
      "The panel's height is one CSS transition over `--collapsible-panel-height`, so the content inside is never measured or pinned.",
      "The chevron turns on the same duration, reading the open state from the trigger's `data-panel-open`.",
      "Reduced motion collapses the duration to nothing through the foundation's global rule — there is no branch to forget.",
    ],
  },
} satisfies FormeMetadata;
