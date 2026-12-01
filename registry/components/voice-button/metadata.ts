import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "voice-button",
  title: "Voice Button",
  description:
    "The record button of a voice interface: push to talk or tap to toggle, a live waveform and a running clock while recording, then transcribing, done or try again. You drive the state; it records nothing itself.",
  category: "audio",
  tier: "free",
  keywords: [
    "voice button",
    "push to talk",
    "record",
    "microphone",
    "speech to text",
    "dictation",
    "transcribe",
  ],
  entry: "./voice-button.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
