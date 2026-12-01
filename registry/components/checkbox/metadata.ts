import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "checkbox",
  title: "Checkbox",
  description:
    "A single choice with a visible label wired to it for a screen reader. An indeterminate state for a select-all with only some rows picked, a description read as a description rather than folded into the name, a destructive variant, and a mark that draws itself in.",
  category: "forms",
  tier: "free",
  keywords: [
    "checkbox",
    "check",
    "toggle",
    "form",
    "choice",
    "indeterminate",
    "select all",
    "shadcn checkbox",
  ],
  entry: "./checkbox.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["@base-ui/react", "motion"],
  usage: `import { Checkbox } from "@/components/forme/checkbox/checkbox";

<Checkbox label="Send me product updates" />`,
  guidance: {
    use: [
      "Options in a form that apply when it is submitted, and lists where several can be picked.",
      "`indeterminate` for a select-all that owns a list where only some rows are picked; it announces as mixed and clears on the next click.",
      "`description` for the one sentence the label cannot carry, which stays out of the accessible name.",
    ],
    avoid: [
      "Settings that apply instantly; use a `Switch`.",
      "One choice out of several; that is a `RadioGroup`.",
    ],
    accessibility: [
      "`label` is a real `<label for>` attached to Base UI's underlying input, so the text is part of the click target — clicking it toggles the box.",
      "The label and the description are separate elements tied with `aria-labelledby` and `aria-describedby`, so a screen reader reads the name and then the description instead of one run-on sentence.",
      '`indeterminate` sets `aria-checked="mixed"`, which is the state assistive technology expects for a partly selected group.',
    ],
    motion: [
      "The mark draws itself in, and changing between a tick and a dash replays the draw rather than swapping the path.",
      "Reduced motion keeps the fade and the draw's end state, and drops the scale and blur.",
    ],
  },
} satisfies FormeMetadata;
