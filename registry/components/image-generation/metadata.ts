import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "image-generation",
  title: "Image Generation",
  description:
    "An image an assistant is making: the frame keeps the image's shape from the start, a field of dots ripples while it generates, the image sharpens in through refining, and a failure offers to try again.",
  category: "data-display",
  tier: "free",
  keywords: [
    "image generation",
    "ai image",
    "loading",
    "placeholder",
    "dall-e",
    "midjourney",
    "canvas",
  ],
  entry: "./image-generation.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
