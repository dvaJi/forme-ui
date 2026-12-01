import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "calendar",
  title: "Calendar",
  description:
    "A month grid for a single date or a range, with no date library. Full WAI-ARIA keyboard support, month and year pickers, min, max and disabled days, a range that previews under the pointer or the keyboard, and a fixed six-week height so nothing below it jumps.",
  category: "inputs",
  tier: "free",
  keywords: ["calendar", "date picker", "date range", "range picker", "datepicker", "booking"],
  entry: "./calendar.tsx",
  registryDependencies: ["forme-foundation"],
  guidance: {
    use: [
      "Picking a date or a span by browsing: a due date, a stay, a report period. `DateRangePicker` wraps it in a popover with a trigger.",
    ],
    avoid: [
      "Dates people know by heart, like a birthday: typing is faster than paging back decades.",
    ],
    accessibility: [
      "One day is in the tab order; arrows, Home, End and Page Up/Down follow the WAI-ARIA date grid, and disabled days stay focusable and are announced as unavailable.",
      "Picking a start, an end or a refused range is announced, and Escape in the month or year picker returns to the days without closing a surrounding popover.",
    ],
    motion: [
      "Months slide 8px in the direction of travel over 150ms and leave faster on the exit curve; reduced motion keeps only the fade.",
      "The range band follows the pointer on the frame: a fading band trails a moving hand.",
    ],
    responsive: [
      "Fills its container up to 18rem; the month and year pickers take exactly the day grid's height.",
    ],
  },
} satisfies FormeMetadata;
