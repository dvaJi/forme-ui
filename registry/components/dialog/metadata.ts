import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "dialog",
  title: "Dialog",
  description:
    "A modal built on the Base UI primitive, so the focus trap, the inert background, Esc to close and the return of focus all come from one well tested place. The backdrop fades and the panel scales in, both in and out, and everything comes from the foundation tokens.",
  category: "overlays",
  tier: "free",
  keywords: [
    "dialog",
    "modal",
    "popup",
    "backdrop",
    "confirm",
    "alert dialog",
    "focus trap",
    "shadcn dialog",
  ],
  entry: "./dialog.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["@base-ui/react"],
  usage: `import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/forme/dialog/dialog";

<Dialog>
  <DialogTrigger asChild>
    <Button variant="secondary">Rename workspace</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Rename workspace</DialogTitle>
      <DialogDescription>Old links still resolve.</DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>`,
  guidance: {
    use: [
      "A task that has to be finished or dismissed before going on: a short form, a decision that needs context.",
    ],
    avoid: [
      "A quick confirmation of something undoable — do it and offer Undo in a toast.",
      "Long or multi-step flows that deserve their own page.",
      "Panels on a phone that should come up from the bottom; use the `Drawer`.",
    ],
    accessibility: [
      "Base UI traps focus inside, makes the page behind it inert, closes on Esc and returns focus to the trigger.",
      "`DialogTitle` and `DialogDescription` name and describe it for screen readers; keep both.",
    ],
    motion: [
      "The scrim fades and the panel pops in on the standard duration, and both leave faster than they arrived.",
    ],
    responsive: ["The panel is capped at `max-w-md` and the footer's buttons stack below `sm`."],
  },
} satisfies FormeMetadata;
