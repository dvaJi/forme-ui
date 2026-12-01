import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "lightbox",
  title: "Lightbox",
  description:
    "A photo gallery whose thumbnails fly into a full-screen viewer and back again. Arrow keys, a thumbnail strip and swipe move between photos, and it is a Base UI dialog underneath, so focus is trapped and returns to the thumbnail you opened.",
  category: "overlays",
  tier: "free",
  keywords: ["lightbox", "gallery", "image viewer", "photo grid", "shared layout", "zoom"],
  entry: "./lightbox.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
