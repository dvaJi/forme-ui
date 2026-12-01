import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "alert",
  title: "Alert",
  description:
    "An inline message in four states, with a matching icon, an optional title and room for an action. The dismiss control collapses the message out of the flow so what follows closes the gap, and only the destructive state interrupts a screen reader.",
  category: "feedback",
  tier: "free",
  keywords: [
    "alert",
    "callout",
    "banner",
    "notice",
    "message",
    "dismissible",
    "inline error",
    "shadcn alert",
  ],
  entry: "./alert.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["motion"],
  usage: `import { Alert } from "@/components/forme/alert/alert";

<Alert variant="warning" title="You are at 92% of your seat limit">
  New invitations will queue once the workspace is full.
</Alert>`,
  guidance: {
    use: [
      "A message about the page or a section of it: a failed load, a limit approaching, a confirmation the reader should see next to the thing it concerns.",
      "`dismissible` when the reader can act on the message and it should then stay gone; the close button is the acknowledgement.",
      "`action` for the one thing to do about it — add seats, retry, update the card.",
    ],
    avoid: [
      "Something the page will show again on reload; a dismiss that does not persist trains people to ignore it. Leave `dismissible` off.",
      "A message that interrupts the whole task; that is a `Dialog`.",
      "A one-off confirmation of an action just taken; that is a `Toast`, which does not occupy the page.",
    ],
    accessibility: [
      'Only `destructive` uses `role="alert"`, which interrupts a screen reader; the rest are `role="status"` and wait their turn.',
      "The close button has an accessible name and, on dismissing, moves focus to `returnFocusRef` when it would otherwise land on the body.",
      "The icon is decorative and hidden, so the message is not announced twice.",
    ],
    motion: [
      "The entrance and exit are skipped on first render, so an alert present at page load does not animate in.",
      "Dismissing collapses height and fades together, so the content below slides up rather than jumping.",
      "Reduced motion drops the height change and keeps a short fade.",
    ],
    responsive: [
      "The action sits beside the message on wide screens and below it on narrow ones, aligned with the text rather than the icon.",
    ],
  },
} satisfies FormeMetadata;
