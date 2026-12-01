import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "dock",
  title: "Dock",
  description:
    "A macOS-style row of icons that swell under the pointer on a spring, with their neighbours growing too. Labels show on hover and focus, open apps get a dot, and reduced motion keeps every icon at its resting size.",
  category: "navigation",
  tier: "free",
  keywords: ["dock", "macos dock", "magnification", "app bar", "floating navigation", "toolbar"],
  entry: "./dock.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
