import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "theme-toggle",
  title: "Theme Toggle",
  description:
    "A sun that sets into a crescent moon, and the new theme revealed from the button with a View Transition: a circle, a soft-edged spill or a shutter, measured to the farthest corner. No theme library, no flash, and a setTheme you can call from anywhere.",
  category: "buttons",
  tier: "free",
  keywords: [
    "theme toggle",
    "dark mode",
    "light mode",
    "view transition",
    "mode switch",
    "sun moon",
  ],
  entry: "./theme-toggle.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { ThemeToggle, themeScript } from "@/components/forme/theme-toggle/theme-toggle";

// In <head>, so the stored theme applies before the first paint:
<script dangerouslySetInnerHTML={{ __html: themeScript }} />

<ThemeToggle reveal="circle" />`,
  guidance: {
    use: ["Switching between the light and dark theme from a header or a settings page."],
    avoid: [
      "Offering a “system” option as well — that needs a three-way control, such as a `SegmentedControl`.",
    ],
    accessibility: [
      "It is a toggle button named “Dark mode” and pressed while dark is on.",
      "The icon is drawn from the `.dark` class, so the server and client render the same and there is no flash of the wrong icon.",
    ],
    motion: [
      "The new theme is revealed from the button with a View Transition: a circle, a soft circle, a shutter, or `none`.",
      "Where View Transitions are missing, or with reduced motion, the theme simply changes.",
    ],
  },
} satisfies FormeMetadata;
