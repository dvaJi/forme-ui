import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "dashboard",
  title: "Dashboard",
  description:
    "A full application screen that works with no props: a workspace switcher and nav that collapse to an icon rail and open as a sheet on narrow containers, search on /, notifications, a theme toggle, KPI stats, a revenue chart with range and period delta, channels and plan mix, a selectable invoice table with row actions and undo, payouts and an activity feed.",
  category: "saas",
  tier: "free",
  keywords: [
    "dashboard",
    "admin",
    "analytics",
    "app shell",
    "saas dashboard",
    "metrics",
    "invoices",
    "charts",
    "command menu",
    "notifications",
  ],
  entry: "./dashboard.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
