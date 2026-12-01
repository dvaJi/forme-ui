import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "color-picker",
  title: "Color picker",
  description:
    "A full colour editor: a saturation and brightness area, hue and opacity rails, a hex field, numeric channels, screen sampling and preset swatches — all composed from parts, opened from a trigger chip that previews the value.",
  category: "inputs",
  tier: "free",
  keywords: [
    "color picker",
    "colour",
    "hex",
    "hsv",
    "hue",
    "opacity",
    "eyedropper",
    "swatch",
    "input",
  ],
  entry: "./color-picker.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerContent,
  ColorPickerHexInput,
  ColorPickerHue,
  ColorPickerTrigger,
} from "@/components/forme/color-picker/color-picker";

<ColorPicker defaultValue="#ec4899" label="Accent colour">
  <ColorPickerTrigger />
  <ColorPickerContent>
    <ColorPickerArea />
    <ColorPickerHue />
    <ColorPickerAlpha />
    <ColorPickerHexInput />
  </ColorPickerContent>
</ColorPicker>`,
  guidance: {
    use: [
      "Picking a colour rather than choosing one from a fixed palette — for a short list, a `ColorSelector` is faster to use and to scan.",
      "`onValueCommit` for anything that saves or re-renders the page, so a drag is one update instead of hundreds.",
      "A duplicate of the current value beside the editor, so the choice can be read back after the panel closes.",
    ],
    avoid: [
      "`alpha` when the value ends up in a place that cannot render transparency — an email, a token with no alpha channel — since the last two hex digits will be silently dropped.",
      "A picker for a decision the design already made; a preset row alone is less work for everyone.",
    ],
    accessibility: [
      "The area is a 2D slider with one accessible name and a value text naming both axes, because two separate sliders would not say they belong together.",
      "Every rail takes arrows, Page Up and Page Down, Home and End; the loupe and the thumb's white ring are decorative and hidden from the tree.",
      "The panel is a popover dialog: it takes focus on open, closes on Escape and on an outside press, and returns focus to the trigger.",
    ],
    motion: [
      "The thumb glides on a spring while dragging so the control feels like it has mass, and the loupe lifts with a small overshoot to say it is picked up.",
      "The preset ring hops along an arc between swatches; a straight spring would pass through the swatch in between.",
      "Reduced motion keeps every position change and drops the lift, the hop and the entrance.",
    ],
    responsive: [
      "The trigger is a fit-content chip, so it sits in a form row without stretching; the panel is 288px and will not fit beside a narrow control, so place it where it has room below.",
      "The numeric channel fields share the row evenly and stay legible down to four of them.",
    ],
  },
} satisfies FormeMetadata;
