"use client";

import { useState } from "react";

import { Transcript } from "../transcript";
import type { TranscriptSegment } from "../transcript";

// A diarised meeting: each segment knows who said it. With no audio attached,
// clicking a line simply marks it — wire `onSeek` to a player to jump there.
const segments: TranscriptSegment[] = [
  {
    speaker: "Maya",
    start: 0,
    end: 6,
    text: "Let's start with the launch. Where did we land on the date?",
  },
  {
    speaker: "Jon",
    start: 6.5,
    end: 13,
    text: "The twelfth. Design needs until Friday for the onboarding flow, so anything earlier is a stretch.",
  },
  {
    speaker: "Maya",
    start: 13.5,
    end: 18,
    text: "Fine by me. Support, are the help articles on track?",
  },
  {
    speaker: "Priya",
    start: 18.5,
    end: 26,
    text: "Drafts are done. We want them live a week before release so the team can learn them.",
  },
  { speaker: "Jon", start: 26.5, end: 31, text: "Then the fifth is our real deadline for copy." },
  {
    speaker: "Maya",
    start: 31.5,
    end: 36,
    text: "Agreed. I'll put the fifth and the twelfth in the notes.",
  },
];

export function SpeakersExample() {
  const [time, setTime] = useState(6.5);

  return (
    <Transcript
      segments={segments}
      time={time}
      onSeek={setTime}
      className="max-h-96 w-full max-w-xl rounded-xl border border-border bg-card p-2 lit edge"
    />
  );
}
