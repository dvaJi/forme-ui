import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "dropdown",
  title: "Dropdown",
  description:
    "A menu of actions revealed from a trigger. Grouped, with labels, a destructive variant, checkbox items, and full keyboard and typeahead support from the Base UI menu primitive — Forme adds only the surface and the motion.",
  category: "overlays",
  tier: "free",
  keywords: [
    "dropdown",
    "menu",
    "action menu",
    "context menu",
    "overflow menu",
    "select menu",
    "shadcn dropdown-menu",
  ],
  entry: "./dropdown.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["@base-ui/react", "lucide-react"],
  usage: `import {
  Dropdown, DropdownContent, DropdownItem, DropdownTrigger,
} from "@/components/forme/dropdown/dropdown";

<Dropdown>
  <DropdownTrigger>Options</DropdownTrigger>
  <DropdownContent align="end">
    <DropdownItem onClick={rename}>Rename</DropdownItem>
    <DropdownItem destructive onClick={remove}>Delete</DropdownItem>
  </DropdownContent>
</Dropdown>`,
  guidance: {
    use: [
      "A short list of actions behind one trigger: a row's options, an account menu.",
      "Toggling options with `DropdownCheckboxItem`.",
    ],
    avoid: [
      "Choosing a value for a form field — that is a `Select`.",
      "Searching a long list of commands; use the `CommandMenu`.",
    ],
    accessibility: [
      "Base UI handles roving focus, typeahead, `aria-expanded` and Esc, and returns focus to the trigger.",
      "A `destructive` item is coloured and still announced by its label, so the meaning never rests on colour alone.",
    ],
    motion: [
      "The menu grows from its trigger (`--transform-origin`) with a slight scale and blur, and exits faster than it enters.",
    ],
    responsive: ["It is portalled and repositions to stay on screen near the edges."],
  },
} satisfies FormeMetadata;
