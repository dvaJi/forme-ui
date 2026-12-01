import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "drawer",
  title: "Drawer",
  description:
    "A bottom sheet on the Base UI dialog, so it keeps the focus trap, Esc and focus return. Drag it down by the handle or header and it follows your finger, then springs back or closes when pulled past a third of its height or flicked.",
  category: "overlays",
  tier: "free",
  keywords: ["drawer", "bottom sheet", "sheet", "vaul", "mobile modal", "swipe to dismiss"],
  entry: "./drawer.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import {
  Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger,
} from "@/components/forme/drawer/drawer";

<Drawer>
  <DrawerTrigger asChild>
    <Button variant="secondary">Filters</Button>
  </DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Filter listings</DrawerTitle>
    </DrawerHeader>
    <DrawerBody>…</DrawerBody>
  </DrawerContent>
</Drawer>`,
  guidance: {
    use: ["Panels on a phone: filters, a share sheet, the details of a row."],
    avoid: [
      "Desktop layouts where a side panel or a `Dialog` reads better than a sheet from the bottom.",
    ],
    accessibility: [
      "It is a Base UI dialog underneath: focus is trapped, the page is inert, Esc closes it and focus returns to the trigger.",
    ],
    motion: [
      "Drag the handle or header and the sheet follows the finger; past a third of its height, or on a quick flick, it closes.",
      "The drag writes a transform straight to the element, so it keeps up with the pointer without re-rendering.",
    ],
    responsive: ["The footer's buttons stack on a phone and sit in a row from `sm`."],
  },
} satisfies FormeMetadata;
