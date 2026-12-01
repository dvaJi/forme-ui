"use client";

import { useMemo, useRef, useState } from "react";

import { AudioPlayer } from "../audio-player/audio-player";
import type { AudioPlayerHandle } from "../audio-player/audio-player";
import { synthClip } from "../audio-player/demo-clip";
import { Transcript } from "./transcript";
import type { TranscriptSegment } from "./transcript";

const lines = [
  { speaker: "Maya", text: "Thanks for joining. Quick summary of where we landed." },
  {
    speaker: "Maya",
    text: "The launch moves to the twelfth, and design signs off on onboarding by Friday.",
  },
  { speaker: "Jon", text: "Support gets the new help articles a week before release." },
  {
    speaker: "Maya",
    text: "If anything looks wrong, reply in the thread and I will update the notes.",
  },
];

// Timings the way a speech model returns them: a start and end per word,
// longer words taking longer, a pause between lines.
function timeLines(): TranscriptSegment[] {
  let clock = 0.4;
  return lines.map(({ speaker, text }) => {
    const words = text.split(" ").map((word) => {
      const start = clock;
      const end = start + 0.12 + word.length * 0.045;
      clock = end + (/[.,]$/.test(word) ? 0.3 : 0.06);
      return { text: word, start, end };
    });
    clock += 0.5;
    return { speaker, text, start: words[0]!.start, end: words.at(-1)!.end, words };
  });
}

export function TranscriptDemo() {
  const segments = useMemo(() => timeLines(), []);
  const clip = useMemo(
    () =>
      synthClip(
        segments.flatMap((segment) => segment.words ?? []),
        segments.at(-1)!.end + 0.6,
      ),
    [segments],
  );
  const player = useRef<AudioPlayerHandle>(null);
  const [time, setTime] = useState(0);

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Transcript
        segments={segments}
        time={time}
        onSeek={(seconds) => player.current?.seek(seconds, { play: true })}
        className="max-h-72 rounded-xl border border-border bg-card p-2 lit edge"
      />
      <AudioPlayer
        ref={player}
        src={clip}
        markers={segments.map((segment) => segment.start)}
        onTimeUpdate={setTime}
      />
    </div>
  );
}
