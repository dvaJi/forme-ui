"use client";

import { CircleAlert, Check, Mic } from "lucide-react";
import type { KeyboardEvent, PointerEvent } from "react";
import { useEffect, useState } from "react";

import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { Loader } from "../loader/loader";
import { Waveform } from "../waveform/waveform";

export type VoiceButtonState = "idle" | "recording" | "processing" | "success" | "error";

export interface VoiceButtonProps {
  /** Controlled: the app moves it on, because only the app knows when transcription ends. */
  state: VoiceButtonState;
  /** Fires on press (hold) or first click (toggle). Start the recorder here. */
  onStart?: () => void;
  /** Fires on release (hold) or second click (toggle). Stop and transcribe here. */
  onStop?: () => void;
  /**
   * `hold` is push-to-talk: press, speak, release — Space or Enter held down
   * does the same. `toggle` is click to start, click to stop.
   */
  mode?: "hold" | "toggle";
  /** Microphone loudness, 0–1, for the waveform while recording. */
  level?: number;
  /** Or the recorder's analyser, for a spectrum instead of a level. */
  analyser?: AnalyserNode | null;
  /** Replaces the default label for the current state. */
  label?: string;
  className?: string;
}

const restingLabel = { hold: "Hold to talk", toggle: "Tap to talk" } as const;

const announcement: Partial<Record<VoiceButtonState, string>> = {
  recording: "Recording",
  processing: "Transcribing",
  success: "Transcribed",
  error: "Transcription failed",
};

function elapsed(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * The record button of a voice interface, as a state machine you drive:
 * idle → recording (a live waveform and a running clock) → processing →
 * success or error, which both accept another press. It records nothing
 * itself; `onStart` and `onStop` are where the `MediaRecorder` goes.
 */
export function VoiceButton({
  state,
  onStart,
  onStop,
  mode = "hold",
  level,
  analyser = null,
  label,
  className,
}: VoiceButtonProps) {
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const recording = state === "recording";
  const ready = state === "idle" || state === "success" || state === "error";

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [recording]);

  function start() {
    if (!ready) return;
    const time = Date.now();
    setStartedAt(time);
    setNow(time);
    onStart?.();
  }

  function stop() {
    if (recording) onStop?.();
  }

  // Hold: the pointer is captured, so sliding off the button mid-sentence
  // does not cut the recording short. Releasing anywhere sends it.
  const holdHandlers = {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start();
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if ((event.key !== " " && event.key !== "Enter") || event.repeat) return;
      event.preventDefault();
      start();
    },
    onKeyUp: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      stop();
    },
    // A long press opens the context menu on touch screens; holding is the whole point here.
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
  };
  const toggleHandlers = { onClick: () => (recording ? stop() : start()) };

  const text =
    label ??
    {
      idle: restingLabel[mode],
      recording: mode === "hold" ? "Release to send" : "Tap to stop",
      processing: "Transcribing…",
      success: "Done",
      error: "Try again",
    }[state];

  return (
    <>
      <Button
        variant={state === "idle" ? "primary" : recording ? "danger" : "secondary"}
        aria-pressed={mode === "toggle" ? recording : undefined}
        aria-disabled={state === "processing" || undefined}
        data-state={state}
        className={cn("min-w-44 touch-none justify-start gap-2 px-3", className)}
        {...(state === "processing" ? {} : mode === "hold" ? holdHandlers : toggleHandlers)}
      >
        <span className="flex w-full items-center gap-2">
          {recording ? (
            <Waveform
              state="listening"
              level={level}
              analyser={analyser}
              bars={5}
              aria-label=""
              className="h-5 text-destructive-foreground"
            />
          ) : state === "processing" ? (
            <Loader label="" className="size-4 text-muted-foreground" />
          ) : state === "success" ? (
            <Check aria-hidden className="size-4 text-success-strong" />
          ) : state === "error" ? (
            <CircleAlert aria-hidden className="size-4 text-destructive-strong" />
          ) : (
            <Mic aria-hidden className="size-4" />
          )}
          <span className="flex-1 text-left">{text}</span>
          {recording ? (
            <span className="text-caption-1-medium tnum opacity-80">
              {elapsed(now - startedAt)}
            </span>
          ) : null}
        </span>
      </Button>
      <span aria-live="polite" className="sr-only">
        {announcement[state] ?? ""}
      </span>
    </>
  );
}
