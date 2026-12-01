import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "radio-group",
  title: "Radio group",
  description:
    "A choice of exactly one option. The selected dot travels between options on a spring, each option carries its own label and optional description, and arrow keys move the selection in the direction the options are laid out.",
  category: "forms",
  tier: "free",
  keywords: ["radio group", "radio", "choice", "form", "option", "shadcn radio-group"],
  entry: "./radio-group.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Radio, RadioGroup } from "@/components/forme/radio-group/radio-group";

<RadioGroup defaultValue="daily" aria-label="Digest frequency">
  <Radio value="daily" label="Daily digest" description="One email each morning." />
  <Radio value="weekly" label="Weekly summary" description="Every Monday." />
</RadioGroup>`,
  guidance: {
    use: [
      "Two to five mutually exclusive options that should stay visible, so the choice can be compared rather than recalled from a closed menu.",
      "`description` when the label alone cannot carry the consequence — what happens, when, or which one is recommended.",
      "A horizontal group for short labels, by giving `RadioGroup` a `flex-row` class; the arrow keys follow the layout either way.",
    ],
    avoid: [
      "More than about six options: a `Select` keeps the page short and the keyboard path obvious.",
      'Making one option selected by default when "none" is a real answer — start from `undefined`, not the first item.',
    ],
    accessibility: [
      "One tab stop per group: the checked option is reachable, arrows move between options and select as they arrive, exactly like a native radio.",
      "The label is a real `<label>` bound to the hidden input, so the text is part of the target and works with a screen reader's form navigation.",
      '`description` is `aria-describedby`, not folded into the name, so the option is announced as "Daily digest" and then explained.',
    ],
    motion: [
      "The spring is the information: one dot moving between options says the value changed, where a second dot appearing would say the control was replaced.",
      "Reduced motion keeps the travel but removes the spring, so the dot is in its new place on the next frame.",
    ],
    responsive: [
      "Options stack by default; `flex-row` with `flex-wrap` suits short labels and wraps rather than overflowing on narrow screens.",
      "A description makes the option taller, so the row aligns to the top of the label block instead of its centre.",
    ],
  },
} satisfies FormeMetadata;
