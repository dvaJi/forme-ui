import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "agent-image-chat",
  title: "Agent Image Chat",
  description:
    "A chat that makes images: each prompt becomes a turn whose image holds its shape, ripples while it generates and sharpens in, with download, variations, stop and retry. Built from Message, MessageScroller, ImageGeneration and AgentComposer.",
  category: "ai",
  tier: "free",
  keywords: ["image generation", "ai chat", "text to image", "studio", "agent", "prompt"],
  entry: "./agent-image-chat.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
