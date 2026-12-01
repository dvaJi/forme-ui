"use client";

import { useEffect, useRef, useState } from "react";

import { SegmentedControl } from "../segmented-control/segmented-control";
import { VoiceButton } from "./voice-button";
import type { VoiceButtonState } from "./voice-button";

const replies = [
  "Move the design review to Thursday afternoon.",
  "Add oat milk and coffee filters to the shopping list.",
  "Remind me to call the venue at four.",
];

export function VoiceButtonDemo() {
  const [mode, setMode] = useState<"hold" | "toggle">("hold");
  const [state, setState] = useState<VoiceButtonState>("idle");
  const [level, setLevel] = useState(0);
  const [transcript, setTranscript] = useState("");
  const turn = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // A stand-in for a microphone: a wandering loudness while "recording".
  useEffect(() => {
    if (state !== "recording") return;
    let frame = 0;
    let t = 0;
    const tick = () => {
      t += 0.07;
      setLevel(
        Math.abs(Math.sin(t) * 0.55 + Math.sin(t * 2.3) * 0.3 + (Math.random() - 0.5) * 0.3),
      );
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [state]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function stop() {
    setState("processing");
    timer.current = setTimeout(() => {
      // Every third take fails, so the error state is one click away.
      const failed = ++turn.current % 3 === 0;
      setState(failed ? "error" : "success");
      setTranscript(failed ? "" : replies[turn.current % replies.length]!);
    }, 1200);
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6 py-6">
      <SegmentedControl
        label="Recording mode"
        size="sm"
        value={mode}
        onValueChange={(value) => setMode(value as "hold" | "toggle")}
        options={[
          { value: "hold", label: "Push to talk" },
          { value: "toggle", label: "Tap to toggle" },
        ]}
      />
      <VoiceButton
        state={state}
        mode={mode}
        level={level}
        onStart={() => {
          clearTimeout(timer.current);
          setTranscript("");
          setState("recording");
        }}
        onStop={stop}
      />
      <p className="min-h-10 text-center text-body-regular text-muted-foreground">
        {transcript ? `“${transcript}”` : state === "error" ? "Couldn’t hear that. Try again." : ""}
      </p>
    </div>
  );
}
