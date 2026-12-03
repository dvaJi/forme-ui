import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "ripple",
  title: "Ripple",
  description:
    "A pulse that beats from a point and sends a wave racing out through a field of dots, bending and lighting them as it passes. Whatever sits on the source, such as a button, can beat in time with it. A WebGL shader in the theme's own colours.",
  category: "backgrounds",
  tier: "free",
  keywords: [
    "background",
    "ripple",
    "rings",
    "pulse wave",
    "pulse",
    "radar",
    "webgl",
    "shader",
    "animated background",
  ],
  entry: "./ripple.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { Ripple } from "@/components/forme/ripple/ripple";

<section className="relative h-80 overflow-hidden">
  <Ripple>
    <button style={{ scale: "calc(1 + var(--ripple-beat, 0) * 0.1)" }}>
      Start recording
    </button>
  </Ripple>
</section>`,
  guidance: {
    use: [
      "Behind one thing that deserves the eye: a call to action, an empty state, a microphone that is listening.",
      "Put that thing inside it as children: it sits on the source, and `var(--ripple-beat)` lets it swell or glow on every pulse.",
      "`origin={{ x: 50, y: 40 }}` to move the source; `interval={2.4}` for a calmer beat.",
    ],
    avoid: [
      "Behind content spread across the surface: the rings point at the centre, and pull the eye there.",
      "Signalling progress or loading; it never ends, so it says nothing about how long is left.",
    ],
    accessibility: [
      "The waves are `aria-hidden` and never take the pointer; children stay interactive and in the reading order.",
    ],
    motion: [
      "The source flashes on every beat and a wave races out, widening and fading as it goes, a new one every 1.4 seconds; it draws only while on screen, at most thirty frames a second.",
      "`--ripple-beat` follows the shader's own clock, so the children beat exactly with the flash, without re-rendering React.",
      "Under reduced motion it holds one still frame, and still follows a theme switch.",
    ],
    responsive: [
      "Waves are measured against the short side, so they stay round at any shape and the source stays on `origin`; faint CSS rings stand in until WebGL is ready, and wherever it is missing.",
    ],
  },
} satisfies FormeMetadata;
