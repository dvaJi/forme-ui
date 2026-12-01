import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "transcript",
  title: "Transcript",
  description:
    "A transcript that follows the audio: the current line is marked and kept in view, the word being said lights within it, and any line or word seeks back to where it was spoken. One tab stop, arrow keys between lines.",
  category: "audio",
  tier: "free",
  keywords: [
    "transcript",
    "karaoke",
    "word timestamps",
    "captions",
    "speech to text",
    "whisper",
    "synced lyrics",
  ],
  entry: "./transcript.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "speakers",
      title: "Speakers",
      description:
        "A diarised meeting: each line carries who said it, and a click marks the line — wire onSeek to a player to jump there.",
    },
    {
      name: "live-captions",
      title: "Live captions",
      description:
        "Lines join as a streaming speech-to-text service finalises them, and the box keeps up with the newest one.",
    },
  ],
} satisfies FormeMetadata;
