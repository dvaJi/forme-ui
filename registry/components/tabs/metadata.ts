import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "tabs",
  title: "Tabs",
  description:
    "Tabs built on the Base UI primitive, so arrow keys, Home and End and the roving tab order come for free. The primitive measures the selected tab and publishes it as a CSS variable, so the underline glides without this component holding a single ref.",
  category: "navigation",
  tier: "free",
  keywords: [
    "tabs",
    "tab bar",
    "segmented control",
    "animated underline",
    "indicator",
    "shadcn tabs",
  ],
  entry: "./tabs.tsx",
  registryDependencies: ["forme-foundation"],
  dependencies: ["@base-ui/react"],
  usage: `import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/forme/tabs/tabs";

<Tabs defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="activity">Activity</TabsTrigger>
    <TabsIndicator />
  </TabsList>
  <TabsContent value="overview">…</TabsContent>
  <TabsContent value="activity">…</TabsContent>
</Tabs>`,
  guidance: {
    use: [
      "Sibling panels of the same object — Overview, Activity, Settings — where only one is needed at a time.",
    ],
    avoid: [
      "Switching how the same content is shown (List, Board): that is a `SegmentedControl`.",
      "Steps that must happen in order; use `Steps`.",
    ],
    accessibility: [
      "The WAI-ARIA tabs pattern from Base UI: one tab stop for the list, arrow keys between tabs, and each panel labelled by its tab.",
    ],
    motion: [
      "The underline glides to the selected tab in 150ms on the on-screen curve, moved by `translate` from measurements Base UI writes as custom properties.",
      "It renders before hydration, so a server-rendered page shows it on the first frame.",
    ],
  },
} satisfies FormeMetadata;
