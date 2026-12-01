import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "command-menu",
  title: "Command menu",
  description:
    "A command palette opened with ⌘K or Ctrl K, with a search field, grouped items and matched letters highlighted as you type. Ranking prefers whole-word matches, and cmdk's list runs inside a Base UI dialog for the focus trap.",
  category: "navigation",
  tier: "free",
  keywords: [
    "command menu",
    "command palette",
    "cmdk",
    "search dialog",
    "fuzzy search",
    "keyboard shortcut",
    "spotlight",
    "shadcn command",
  ],
  entry: "./command-menu.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import {
  CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuInput, CommandMenuItem, CommandMenuList,
} from "@/components/forme/command-menu/command-menu";

<CommandMenu open={open} onOpenChange={setOpen}>
  <CommandMenuInput placeholder="Search…" />
  <CommandMenuList>
    <CommandMenuEmpty>Nothing found.</CommandMenuEmpty>
    <CommandMenuGroup heading="Projects">
      <CommandMenuItem description="Design system" onSelect={() => go("/forme-web")}>
        forme-web
      </CommandMenuItem>
    </CommandMenuGroup>
  </CommandMenuList>
</CommandMenu>`,
  guidance: {
    use: [
      "Finding a page or running a command by name, keyword or a few letters in order, with the matching letters highlighted as you type.",
    ],
    avoid: [
      "A handful of actions on one object; a `Dropdown` is closer to hand.",
      "The only way to reach something. Everything in the palette should also be reachable without it.",
    ],
    accessibility: [
      "Focus stays in the input while the arrow keys move the selection and Enter runs it.",
      "Escape clears the query first and closes on the second press; the result count is announced as it changes.",
      "`label` names the palette and the search field for screen readers.",
    ],
    motion: [
      "The panel condenses in — fade, 96% scale, a slight blur — over 150ms and leaves on the exit curve; the selection tint glides between rows in 150ms. Reduced motion collapses both to an instant change.",
    ],
  },
} satisfies FormeMetadata;
