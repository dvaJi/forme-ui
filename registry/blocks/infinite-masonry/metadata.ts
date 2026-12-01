import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "infinite-masonry",
  title: "Infinite Masonry",
  description:
    "An endless photo feed in balanced columns. Tiles reserve their space from the image size, so nothing shifts as pages arrive; the next page loads as the shortest column nears view; and it is an ARIA feed with Page Down between items. No virtualiser, no dependencies.",
  category: "application",
  tier: "free",
  keywords: ["masonry", "infinite scroll", "gallery", "feed", "pinterest", "photos", "grid"],
  entry: "./infinite-masonry.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
