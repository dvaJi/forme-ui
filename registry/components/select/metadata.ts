import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "select",
  title: "Select",
  description:
    "A choice from a list too long for radio buttons. Grouped with labels, an inline check on the selected option, typeahead and arrow-key navigation from the Base UI select primitive, and a label in the trigger that rolls in the direction of the list — down for a later option, up for an earlier one.",
  category: "forms",
  tier: "free",
  keywords: ["select", "dropdown", "picker", "form", "combobox", "shadcn select"],
  entry: "./select.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["@base-ui/react", "lucide-react", "motion"],
  usage: `import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/forme/select/select";

<Select items={regions} defaultValue="eu">
  <SelectTrigger aria-label="Region">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="eu">Europe</SelectItem>
    <SelectItem value="us">United States</SelectItem>
  </SelectContent>
</Select>`,
  guidance: {
    use: [
      "Picking one value from a list too long for radio buttons, such as a region, a timezone or a role.",
      "Pass `items` when the options are known up front: it is what lets the trigger roll the new label in the direction you moved.",
    ],
    avoid: [
      "Two to five options that should all be visible; use a `RadioGroup` or a `SegmentedControl`.",
      "Choosing several values; that is a `MultiSelect`.",
      "Running actions — a list of actions is a `Dropdown`.",
    ],
    accessibility: [
      "Base UI gives it the listbox pattern: typeahead, arrow keys, Home and End, and Esc to close.",
      "The rolling label is `aria-hidden`; a separate visually hidden copy holds the value, so a screen reader hears one label rather than the outgoing and incoming one together.",
    ],
    motion: [
      "The label rolls in the direction of the list — a later option rises from below, an earlier one drops from above — so the motion says which way you moved.",
      "Both the value roll and the popup animate on the shared tokens, and the popup exits faster than it enters.",
      "Reduced motion keeps a short crossfade and drops the movement and blur.",
    ],
  },
} satisfies FormeMetadata;
