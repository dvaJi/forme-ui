"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "../button/button";
import { Waveform } from "./waveform";
import type { WaveformState } from "./waveform";

const states: { state: WaveformState; caption: string }[] = [
  { state: "idle", caption: "Idle" },
  { state: "listening", caption: "Listening" },
  { state: "thinking", caption: "Thinking" },
  { state: "speaking", caption: "Speaking" },
];

export function WaveformDemo() {
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [micError, setMicError] = useState(false);
  const stopMic = useRef<() => void>(null);

  useEffect(() => () => stopMic.current?.(), []);

  async function toggleMic() {
    if (stopMic.current) {
      stopMic.current();
      stopMic.current = null;
      setAnalyser(null);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const context = new AudioContext();
      const node = context.createAnalyser();
      node.fftSize = 512;
      node.smoothingTimeConstant = 0.6;
      context.createMediaStreamSource(stream).connect(node);
      stopMic.current = () => {
        for (const track of stream.getTracks()) track.stop();
        void context.close();
      };
      setMicError(false);
      setAnalyser(node);
    } catch {
      setMicError(true);
    }
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-8 py-4">
      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
        {states.map(({ state, caption }) => (
          <div
            key={state}
            className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card px-3 py-4 lit edge"
          >
            <Waveform state={state} bars={7} />
            <span className="text-caption-1-medium text-muted-foreground">{caption}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-3">
        <Waveform
          state={analyser ? "listening" : "idle"}
          analyser={analyser}
          bars={21}
          className="h-14 gap-1 [&>span]:w-1"
          aria-label={analyser ? "Microphone level" : "Microphone off"}
        />
        <Button variant="secondary" size="small" aria-pressed={!!analyser} onClick={toggleMic}>
          {analyser ? "Stop microphone" : "Use microphone"}
        </Button>
        <p aria-live="polite" className="h-5 text-body-2-regular text-muted-foreground">
          {micError
            ? "Microphone unavailable."
            : analyser
              ? "Speak — each bar is a band of your voice."
              : ""}
        </p>
      </div>
    </div>
  );
}
