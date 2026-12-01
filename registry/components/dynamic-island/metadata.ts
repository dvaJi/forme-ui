import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "dynamic-island",
  title: "Dynamic Island",
  description:
    "A black pill that morphs on a spring to fit whatever it is showing: a timer, a call, a song or a notification. Content swaps through a short blur crossfade, the corners never stretch mid-morph, and each change is announced politely.",
  category: "motion",
  tier: "free",
  keywords: [
    "dynamic island",
    "morph",
    "live activity",
    "now playing",
    "status pill",
    "notification",
  ],
  entry: "./dynamic-island.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { DynamicIsland } from "@/components/forme/dynamic-island/dynamic-island";

<DynamicIsland view={view} announce={\`Now showing \${view}\`}>
  {view === "timer" ? <Timer /> : <NowPlaying />}
</DynamicIsland>`,
  guidance: {
    use: [
      "A single live status that changes shape with its content: a timer, a call, the track that is playing.",
      "A compact notification surface that grows for a moment and settles back.",
    ],
    avoid: [
      "Content people need to read at length — it is a pill, sized to its content, not a panel.",
      "More than one at a time. Two islands compete for the same glance.",
    ],
    accessibility: [
      "`announce` is read through a polite status region whenever `view` changes, so the change is heard as well as seen.",
      "It is black with white content in both themes, like other media chrome, and keeps that contrast either way.",
    ],
    motion: [
      "The box morphs to the new size on a layout spring while the content swaps through a short blur crossfade.",
      "The radius is set inline so the corners stay round mid-morph instead of stretching.",
      "Reduced motion swaps the content and the size in one frame.",
    ],
  },
} satisfies FormeMetadata;
