import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "voice-picker",
  title: "Voice Picker",
  description:
    "Choose a text-to-speech voice by ear: grouped voice cards in one radio group, each with a play button for a sample beside the radio, and a waveform on the one that is playing.",
  category: "audio",
  tier: "free",
  keywords: [
    "voice picker",
    "text to speech",
    "tts",
    "voice selection",
    "speaker",
    "preview",
    "radio cards",
  ],
  entry: "./voice-picker.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
