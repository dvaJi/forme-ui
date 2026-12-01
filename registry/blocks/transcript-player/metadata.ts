import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "transcript-player",
  title: "Transcript Player",
  description:
    "A recording and its transcript as one surface: the line and word being spoken are marked as it plays, and a click on any line or word seeks there. Takes WhisperX output as it comes.",
  category: "application",
  tier: "free",
  keywords: [
    "transcript",
    "audio player",
    "speech to text",
    "whisper",
    "whisperx",
    "meeting recording",
    "podcast",
    "captions",
    "word timestamps",
  ],
  entry: "./transcript-player.tsx",
  registryDependencies: ["forme-foundation"],
} satisfies FormeMetadata;
