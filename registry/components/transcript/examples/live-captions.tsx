"use client";

import { useEffect, useState } from "react";

import { Waveform } from "../../waveform/waveform";
import { Transcript } from "../transcript";
import type { TranscriptSegment } from "../transcript";

// Lines as a streaming speech-to-text service finalises them, timed in seconds
// from the start of the call.
const incoming: TranscriptSegment[] = [
  { start: 0, end: 3.4, text: "Thanks everyone for joining the quarterly review." },
  {
    start: 3.8,
    end: 8.2,
    text: "Revenue grew every quarter, ending at three hundred and one thousand.",
  },
  { start: 8.6, end: 12.4, text: "The biggest step was the annual plan launch in July." },
  { start: 12.8, end: 16.6, text: "Business customers more than doubled across the year." },
  { start: 17, end: 20.5, text: "Next quarter we focus on onboarding and support." },
  { start: 20.9, end: 24, text: "Questions now, or in the thread afterwards." },
];

export function LiveCaptionsExample() {
  const [time, setTime] = useState(0);
  const end = incoming.at(-1)!.end;

  // A live call has no seek bar: the clock only moves forward, and a line
  // joins the transcript once it has started.
  useEffect(() => {
    const timer = setInterval(() => setTime((now) => (now >= end + 3 ? 0 : now + 0.1)), 100);
    return () => clearInterval(timer);
  }, [end]);

  const heard = incoming.filter((segment) => segment.start <= time);
  const speaking = heard.some((segment) => time <= segment.end);

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <div className="flex items-center gap-2 px-1 text-caption-1-medium text-muted-foreground">
        <Waveform state={speaking ? "listening" : "idle"} bars={5} aria-label="" className="h-4" />
        <span aria-live="polite">{speaking ? "Live captions" : "Waiting for speech"}</span>
      </div>
      <Transcript
        segments={heard}
        time={time}
        className="h-64 rounded-xl border border-border bg-card p-2 lit edge"
      />
    </div>
  );
}
