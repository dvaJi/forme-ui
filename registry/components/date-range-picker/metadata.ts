import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "date-range-picker",
  title: "Date Range Picker",
  description:
    "A button that opens a calendar for a date range: the range said in words on the trigger, a day count, Clear and Done, and optional presets. Ranges can refuse disabled days inside them, for bookings.",
  category: "inputs",
  tier: "free",
  keywords: [
    "date range picker",
    "date picker",
    "range",
    "calendar popover",
    "presets",
    "booking",
    "report period",
  ],
  entry: "./date-range-picker.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { DateRangePicker } from "@/components/forme/date-range-picker/date-range-picker";

<DateRangePicker label="Report period" value={range} onValueChange={setRange} />`,
  guidance: {
    use: [
      "Choosing a span — a report period, a stay, a leave request — where the trigger should say the range in words.",
    ],
    avoid: [
      "A single date: use `Calendar` in a `Popover`, or a plain date field when the date is typed more often than browsed.",
    ],
    accessibility: [
      "The trigger is named with its label and the current range; opening it focuses the selected day so the arrow keys work at once, and closing returns focus to the trigger.",
      "Start, end, refused ranges and the day count are announced as they change.",
    ],
    motion: [
      "The trigger's text morphs between ranges so the layout beside it glides; the popover condenses in like every Forme popover.",
    ],
    responsive: [
      "The popover is the calendar's width and never wider than the screen minus its margins.",
    ],
  },
} satisfies FormeMetadata;
