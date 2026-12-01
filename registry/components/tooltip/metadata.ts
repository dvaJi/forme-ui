import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "tooltip",
  title: "Tooltip",
  description:
    "A short description of a control, shown on hover and on keyboard focus, with an optional arrow. Built on the Base UI primitive and portalled so a tooltip is never clipped by the toolbar or table it belongs to.",
  category: "overlays",
  tier: "free",
  keywords: ["tooltip", "hint", "popover", "aria-describedby", "shadcn tooltip"],
  entry: "./tooltip.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["@base-ui/react"],
  usage: `import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/forme/tooltip/tooltip";

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger asChild>
      <Button iconOnly leadingIcon={Copy} aria-label="Copy" />
    </TooltipTrigger>
    <TooltipContent>Copy</TooltipContent>
  </Tooltip>
</TooltipProvider>`,
  guidance: {
    use: ["Naming an icon-only control, or adding a short hint to something already labelled."],
    avoid: [
      "Anything essential. A tooltip cannot be reached by touch, so the information must exist elsewhere.",
      "Interactive content like links or buttons — that is a `Popover`.",
    ],
    accessibility: [
      "It opens on keyboard focus as well as hover.",
      "It describes its trigger; an icon-only trigger still needs its own `aria-label`.",
    ],
    motion: [
      "It opens after 200ms. Once one has shown, its neighbours open instantly while the pointer travels between them.",
    ],
  },
} satisfies FormeMetadata;
