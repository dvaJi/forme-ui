"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "../button/button";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { VoiceOrb } from "./voice-orb";
import type { VoiceOrbState } from "./voice-orb";

const captions: Record<VoiceOrbState, string> = {
  idle: "Say “Hey Forme” to start.",
  listening: "Listening…",
  thinking: "Looking up your calendar…",
  speaking: "You have two meetings before noon.",
};

export function VoiceOrbDemo() {
  const [state, setState] = useState<VoiceOrbState>("listening");
  const [level, setLevel] = useState(0);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [micError, setMicError] = useState(false);
  const stopMic = useRef<() => void>(null);

  // A stand-in for a TTS stream when no microphone is connected: a wandering
  // loudness value. The orb smooths it, so a jumpy source is fine.
  useEffect(() => {
    if (analyser || (state !== "listening" && state !== "speaking")) return;
    let frame = 0;
    let t = 0;
    const tick = () => {
      t += 0.06;
      setLevel(
        Math.abs(Math.sin(t) * 0.6 + Math.sin(t * 2.7) * 0.3 + (Math.random() - 0.5) * 0.25),
      );
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [state, analyser]);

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
      node.fftSize = 1024;
      context.createMediaStreamSource(stream).connect(node);
      stopMic.current = () => {
        for (const track of stream.getTracks()) track.stop();
        void context.close();
      };
      setMicError(false);
      setAnalyser(node);
      setState("listening");
    } catch {
      setMicError(true);
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-8 py-6">
      <VoiceOrb state={state} level={level} analyser={analyser} size={176} />
      <p aria-live="polite" className="h-5 text-body-2-regular text-muted-foreground">
        {micError
          ? "Microphone unavailable."
          : analyser && state === "listening"
            ? "Listening to your microphone…"
            : captions[state]}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <SegmentedControl
          label="Assistant state"
          size="sm"
          value={state}
          onValueChange={(value) => setState(value as VoiceOrbState)}
          options={[
            { value: "idle", label: "Idle" },
            { value: "listening", label: "Listening" },
            { value: "thinking", label: "Thinking" },
            { value: "speaking", label: "Speaking" },
          ]}
        />
        <Button variant="secondary" size="small" aria-pressed={!!analyser} onClick={toggleMic}>
          {analyser ? "Stop microphone" : "Use microphone"}
        </Button>
      </div>
    </div>
  );
}
