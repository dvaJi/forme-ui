import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "toggle-group",
  title: "Toggle group",
  description:
    "A row of toggles that share a value, or several. One control rather than a row of separate buttons: the selected one is filled and its neighbours stay quiet, and it works for icon-only formatting bars and for labelled density switches alike.",
  category: "inputs",
  tier: "free",
  keywords: [
    "toggle group",
    "toggle",
    "toolbar",
    "segmented",
    "multi select",
    "shadcn toggle-group",
  ],
  entry: "./toggle-group.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["@base-ui/react", "lucide-react"],
} satisfies FormeMetadata;
