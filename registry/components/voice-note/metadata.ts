import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "voice-note",
  title: "Voice Note",
  description:
    "One entry in a list of voice notes: when it was recorded, what was said and the recording to check it against. While transcription runs it holds its place with a waveform and placeholder lines.",
  category: "audio",
  tier: "free",
  keywords: [
    "voice note",
    "voice memo",
    "transcription",
    "speech to text",
    "dictation",
    "recording",
    "notes",
  ],
  entry: "./voice-note.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
