import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "waveform",
  title: "Waveform",
  description:
    "A row of bars for anything that makes or hears sound. Loops on its own while listening or speaking, follows a level or an AnalyserNode's spectrum when given one, and sends a pulse across while thinking.",
  category: "audio",
  tier: "free",
  keywords: [
    "waveform",
    "audio visualizer",
    "equalizer",
    "voice activity",
    "speaking indicator",
    "analyser",
    "agent",
  ],
  entry: "./waveform.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
