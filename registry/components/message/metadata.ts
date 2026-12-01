import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "message",
  title: "Message",
  description:
    "Chat messages assembled from parts: avatar, header, bubble, footer, groups, markers, a typing indicator and a measured Show more. The side is set once and every part follows it, with no provider.",
  category: "data-display",
  tier: "free",
  keywords: [
    "chat",
    "message bubble",
    "conversation",
    "ai chat",
    "typing indicator",
    "assistant",
    "llm",
  ],
  entry: "./message.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
