import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "app-shell",
  title: "App Shell",
  description:
    "The frame of an app: a sidebar of sections and nav items, a header bar, a page header and a scrolling content column. On narrow screens the sidebar becomes a sheet in a native modal dialog.",
  category: "application",
  tier: "free",
  keywords: [
    "app shell",
    "sidebar",
    "layout",
    "navigation",
    "dashboard layout",
    "drawer",
    "header",
  ],
  entry: "./app-shell.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
