import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "button",
  title: "Button",
  description:
    "The primary action element. Five variants and three sizes, gradient primaries that crossfade on hover rather than snap, and an icon contract where the button owns the icon size. No client boundary, so it works in a server component and ships no JavaScript.",
  category: "buttons",
  tier: "free",
  keywords: [
    "cta",
    "action",
    "submit",
    "loading",
    "asChild",
    "gradient",
    "icon",
    "danger",
    "outline",
    "link button",
    "server component",
    "shadcn button",
  ],
  entry: "./button.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Plus } from "lucide-react";
import { Button } from "@/components/forme/button/button";

<Button leadingIcon={Plus}>New project</Button>
<Button variant="secondary">Cancel</Button>`,
  guidance: {
    use: [
      "Any action on the page: submitting a form, opening a dialog, starting a task.",
      "`ButtonLink` for something that looks like a button but navigates.",
    ],
    avoid: [
      "Navigation inside running text — that is a link.",
      "Destructive actions that need a second step; reach for `ConfirmButton` or `HoldButton`.",
    ],
    accessibility: [
      "A native `<button>`, so Enter, Space and the disabled state are the browser's own.",
      "An `iconOnly` button needs an `aria-label`: its icon is decorative and has no name of its own.",
      "While `loading` it is `aria-disabled` and `aria-busy` rather than disabled, so it keeps focus and its width.",
    ],
    motion: [
      "None. Hover and press change colour on the frame they happen, and press is a darker step, never a scale.",
    ],
  },
} satisfies FormeMetadata;
