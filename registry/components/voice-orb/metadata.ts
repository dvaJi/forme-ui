import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "voice-orb",
  title: "Voice Orb",
  description:
    "The presence of a voice assistant: a liquid WebGL sphere that drifts while idle, gathers light as you speak, stirs while thinking and ripples as it speaks. Painted from your theme tokens, and fed by a level or an AnalyserNode.",
  category: "motion",
  tier: "free",
  keywords: [
    "voice orb",
    "ai voice",
    "siri orb",
    "voice assistant",
    "audio visualizer",
    "agent",
    "webgl",
    "shader",
  ],
  entry: "./voice-orb.tsx",
  registryDependencies: ["forme-foundation"],
  usage: `import { VoiceOrb } from "@/components/forme/voice-orb/voice-orb";

<VoiceOrb state={state} analyser={analyser} size={160} />`,
  guidance: {
    use: [
      "The presence of a voice assistant: idle, listening, thinking and speaking in one visual.",
    ],
    avoid: [
      "Showing loudness precisely — use a meter or a waveform for that.",
      "Several on screen at once. Each runs its own WebGL loop.",
    ],
    accessibility: [
      "It is an image whose label names the current state, so a screen reader hears “listening” or “thinking”.",
    ],
    motion: [
      "Each state eases toward its own flow, swirl and glow, so switching state is a glide, never a cut.",
      "The render loop sleeps offscreen and in background tabs.",
      "Reduced motion draws one still frame per state; without WebGL a static gradient sphere stands in.",
    ],
  },
} satisfies FormeMetadata;
