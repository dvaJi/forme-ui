import type { FormeMetadata } from "../../types";

export const metadata = {
  name: "audio-player",
  title: "Audio Player",
  description:
    "A transport bar for one recording: skip back and forward, play, a seek bar, time, volume and speed. Its ref is a small handle, so a transcript or a chapter list can seek and play it from outside.",
  category: "audio",
  tier: "free",
  keywords: [
    "audio",
    "player",
    "scrub",
    "seek bar",
    "voice memo",
    "playback",
    "tts",
    "recording",
    "volume",
    "chapters",
  ],
  entry: "./audio-player.tsx",
  registryDependencies: ["forme-foundation"],
  examples: [
    {
      name: "chapters",
      title: "Chapters",
      description:
        "An episode with a chapter list: the starts become markers on the waveform, the current chapter fills as it plays, and any chapter seeks and plays.",
    },
    {
      name: "keyboard",
      title: "Keyboard shortcuts",
      description:
        "Space, J, K, L, the arrows, M and the number keys, all through the player's handle, with each action confirmed as it happens.",
    },
    {
      name: "plain-seek-bar",
      title: "Plain seek bar",
      description:
        "waveform={false}: a line instead of the recording's shape, and no download to draw it — the choice for long files.",
    },
    {
      name: "volume-popover",
      title: "Volume in a popover",
      description:
        'volume="popover": the icon mutes and unmutes on click, and a slider opens above it on hover or focus.',
    },
    {
      name: "bare",
      title: "Bare",
      description:
        "waveform, speed and volume all off: transport, seek and time only, with the device owning the volume.",
    },
    {
      name: "now-playing",
      title: "Now playing",
      description:
        "A media card that reacts to playback through onPlayingChange, with the player cut to the essentials: a plain seek bar, no speed button and volume in a popover.",
    },
  ],
} satisfies FormeMetadata;
