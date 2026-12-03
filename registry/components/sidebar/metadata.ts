import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "sidebar",
  title: "Sidebar",
  description:
    "An app frame whose navigation collapses to a rail of icons or slides away, with a highlight that glides to the current page and groups that unfold in place. On a narrow frame the same navigation opens as a sheet.",
  category: "navigation",
  tier: "free",
  keywords: [
    "sidebar",
    "collapsible sidebar",
    "icon rail",
    "navigation",
    "app layout",
    "nav menu",
    "animated sidebar",
  ],
  entry: "./sidebar.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "offcanvas",
      title: "Off canvas",
      description:
        "A notes app whose document list slides fully away, leaving the page the whole width.",
    },
  ],
  usage: `import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarTrigger,
} from "@/components/forme/sidebar/sidebar";

<Sidebar
  sidebar={
    <SidebarContent>
      <SidebarGroup title="Workspace">
        <SidebarItem href="/" icon={<Home />} active>Overview</SidebarItem>
      </SidebarGroup>
    </SidebarContent>
  }
>
  <header><SidebarTrigger /></header>
  <main>…</main>
</Sidebar>`,
  guidance: {
    use: [
      '`collapsible="none"` for a sidebar built to stay open, which still opens as a sheet on a narrow frame.',
      "An app with enough sections that people want the navigation out of the way while they work.",
    ],
    avoid: [
      "Assembling a whole app frame from scratch: App Shell is this with a header, page header and content column already named.",
    ],
    accessibility: [
      "On the icon rail each item takes its label as its name and shows it in a tooltip.",
      "The narrow-screen sheet is a modal dialog: focus stays inside it, Escape closes it, and menus inside it still open above it.",
      "A rail slid fully away is inert, so Tab never reaches a link that cannot be seen.",
      "Ctrl+B or ⌘B toggles it when `shortcut` is on, except while typing in a field.",
    ],
    motion: [
      "The rail's width follows on a critically damped spring, labels fade out ahead of it and back in behind it, and the current-page highlight glides between items.",
      "Under reduced motion the rail, the highlight and the groups change at once.",
    ],
    responsive: [
      "It answers to its own width rather than the window's: from 48rem the navigation is a rail, narrower it is a sheet opened by the trigger.",
    ],
  },
} satisfies FormeMetadata;
