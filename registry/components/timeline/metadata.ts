import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "timeline",
  title: "Timeline",
  description:
    "An activity feed of events with a time, a status dot or a custom marker, and a rail that stops at the last item. For audit logs, deploy histories and notifications.",
  category: "data-display",
  tier: "free",
  keywords: ["timeline", "activity feed", "audit log", "history", "events", "changelog"],
  entry: "./timeline.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
