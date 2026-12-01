import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "kbd",
  title: "Kbd",
  description:
    "A keyboard key and a chord of keys, rendered as real kbd elements with a keycap edge. For shortcut hints in menus, tooltips and empty states.",
  category: "data-display",
  tier: "free",
  keywords: ["kbd", "keyboard", "shortcut", "hotkey", "keycap"],
  entry: "./kbd.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
