import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "color-selector",
  title: "Color selector",
  description:
    "A row of colour swatches where exactly one is chosen. Real radio inputs inside a fieldset, so forms, required state, arrow keys and screen-reader grouping all work natively, and one selection ring hops between swatches.",
  category: "inputs",
  tier: "free",
  keywords: ["color selector", "swatch", "colour", "palette", "radio group", "theme"],
  entry: "./color-selector.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import {
  ColorSelector,
  ColorSelectorItem,
  ColorSelectorLabel,
  ColorSelectorList,
} from "@/components/forme/color-selector/color-selector";

<ColorSelector defaultValue="#3478f6" name="accent">
  <ColorSelectorLabel>Accent colour</ColorSelectorLabel>
  <ColorSelectorList>
    <ColorSelectorItem value="#3478f6" color="#3478f6" label="Blue" />
    <ColorSelectorItem value="#ec4899" color="#ec4899" label="Pink" />
  </ColorSelectorList>
</ColorSelector>`,
  guidance: {
    use: [
      "A fixed palette of six or so colours, where seeing them side by side is the point.",
      "`name` on the group rather than per item: the inputs share it, so the browser submits one value and enforces `required` for you.",
      "`color` as a CSS custom property when the swatches should follow the theme instead of being fixed hex values.",
    ],
    avoid: [
      "Arbitrary colour choice — reach for a `ColorPicker`; a swatch row cannot express a colour it does not contain.",
      "Relying on the swatch colour to carry meaning: every item still needs a `label`, because colour alone is not a name.",
    ],
    accessibility: [
      "Native radios in a fieldset with a legend, so the group is announced, arrow keys move and select, and the browser validates `required`.",
      "Focus lands on the visually hidden input and is drawn on the swatch with `peer-focus-visible`, so the ring the user sees is the control they are on.",
      "Every item requires a `label`; the visible swatch is `aria-hidden`, so the name never depends on colour.",
    ],
    motion: [
      "The selection ring is one shared element that hops along an arc, so the change reads as a move rather than a second swatch turning on.",
      "The press scale is the only other motion; reduced motion removes the hop and the scale and keeps the selection itself.",
    ],
    responsive: [
      "The list wraps, so a narrow container becomes two rows instead of overflowing.",
      "`size-11` swatches sit on the 44px touch target; a tighter row should keep 44px of vertical space even if the visual circle shrinks.",
    ],
  },
} satisfies FormeMetadata;
