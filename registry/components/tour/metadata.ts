import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "tour",
  title: "Tour",
  description:
    "A guided tour: a spotlight cut out of the page and a card beside it, which travel together on one spring from step to step. Steps target an element by selector or ref, flip to whichever side has room, dock to an edge on narrow screens and fall back to a centred card when there is nothing to point at.",
  category: "overlays",
  tier: "free",
  keywords: [
    "tour",
    "product tour",
    "onboarding",
    "walkthrough",
    "spotlight",
    "coach marks",
    "guided tour",
  ],
  entry: "./tour.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["@base-ui/react"],
  examples: [
    {
      name: "welcome",
      title: "Welcome",
      description:
        "A dialog that offers the tour first, and starts it once the dialog has finished closing.",
    },
  ],
  usage: `import { Tour, TourTrigger } from "@/components/forme/tour/tour";

<Tour
  steps={[
    { title: "Welcome", description: "A quick look around." },
    { target: "#search", title: "Find anything", description: "Search projects and people." },
    { target: "#new-project", title: "Start a project", side: "left" },
  ]}
>
  <TourTrigger asChild>
    <Button variant="secondary">Take the tour</Button>
  </TourTrigger>
</Tour>`,
  guidance: {
    use: [
      "Introducing a screen someone sees for the first time, or a feature that moved, in three to six steps.",
    ],
    avoid: [
      "Explaining a single control; a `Tooltip` or `Popover` beside it is lighter.",
      "Steps that need the person to use the highlighted control: the page is covered while the tour runs, so the target cannot be clicked.",
    ],
    accessibility: [
      "The card is a dialog named by the step's title; focus moves to Next, stays inside the card and returns to the trigger when the tour ends.",
      "Left and right arrow keys move between steps, Escape ends the tour, and each step change is announced in a polite live region.",
    ],
    motion: [
      "The spotlight and the card glide between targets on `spring.gentle`, and on opening the spotlight closes in on the first target from slightly wider.",
      "Scrolling or resizing moves them with the page 1:1, and a scroll during a glide retargets the spring instead of restarting it.",
      "Reduced motion places the spotlight and the card instantly and keeps only the fades.",
    ],
    responsive: [
      "Below 640px the card docks to the top or bottom edge, whichever is further from the target, at nearly the full width of the screen.",
    ],
  },
} satisfies FormeMetadata;
