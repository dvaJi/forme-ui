import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "popover",
  title: "Popover",
  description:
    "A small surface anchored to a trigger, with a title and a description that Base UI wires into the accessibility tree so the popover is announced with a name. Collision-aware placement, portalled so it escapes overflow, and a Close part for the explicit way out.",
  category: "overlays",
  tier: "free",
  keywords: ["popover", "floating panel", "anchored", "tooltip", "overlay", "shadcn popover"],
  entry: "./popover.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["@base-ui/react"],
  usage: `import {
  Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger,
} from "@/components/forme/popover/popover";

<Popover>
  <PopoverTrigger asChild>
    <Button variant="secondary">Share</Button>
  </PopoverTrigger>
  <PopoverContent>
    <PopoverTitle>Share this view</PopoverTitle>
    <PopoverDescription>Anyone with the link can see it.</PopoverDescription>
  </PopoverContent>
</Popover>`,
  guidance: {
    use: [
      "Small interactive panels anchored to a control: a share box, a quick filter, a colour picker.",
    ],
    avoid: [
      "Content that blocks the page until it is handled — that is a `Dialog`.",
      "Plain text hints on hover; use a `Tooltip`.",
    ],
    accessibility: [
      "`PopoverTitle` and `PopoverDescription` make it announced as a dialog with a name and a description.",
      "Base UI moves focus in, closes on Esc and returns focus to the trigger.",
    ],
    motion: [
      "It grows from its trigger with a slight scale and blur, and exits faster than it enters.",
    ],
  },
} satisfies FormeMetadata;
