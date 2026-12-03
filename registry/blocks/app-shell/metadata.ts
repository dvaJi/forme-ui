import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "app-shell",
  title: "App Shell",
  description:
    "The frame of an app: a sidebar of sections and nav items, a header bar, a page header and a scrolling content column. Built on Sidebar: the header's button collapses the nav to an icon rail, and on a narrow frame opens it as a sheet.",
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
  guidance: {
    use: [
      "The whole frame of an app at once: nav, header, page title and content, named for what they are.",
    ],
    avoid: ["Navigation with nested groups or a frame of your own: use Sidebar's parts directly."],
  },
} satisfies FormeMetadata;
