"use client";

import { useEffect, useRef } from "react";

import { cn } from "../../lib/cn";

export type WaveformState = "idle" | "listening" | "thinking" | "speaking";

export interface WaveformProps {
  state?: WaveformState;
  /** Loudness, 0–1. While listening or speaking, the bars follow it instead of looping. */
  level?: number;
  /**
   * A caller-owned analyser. While listening or speaking each bar reads its own
   * slice of the spectrum, so the row is a real equaliser. Never opens a microphone itself.
   */
  analyser?: AnalyserNode | null;
  /** How many bars. Odd counts keep a centre bar, which reads as the loudest. */
  bars?: number;
  className?: string;
  /** Pass `""` when a visible caption already says what the bars show. */
  "aria-label"?: string;
}

const label = {
  idle: "Audio idle",
  listening: "Listening",
  thinking: "Processing",
  speaking: "Speaking",
} satisfies Record<WaveformState, string>;

/** Loop length per state, in ms. Speaking runs fastest so it never reads as listening. */
const loop = { listening: 1100, thinking: 1400, speaking: 720 } as const;

/** Taller in the middle, so a row of bars has the silhouette of a voice. */
function envelope(index: number, count: number) {
  return 0.35 + 0.65 * Math.sin((Math.PI * (index + 0.5)) / count);
}

/**
 * A row of bars for anything that makes or hears sound: a recording, a reply
 * being spoken, a model thinking. Idle is a still, low row; listening and
 * speaking loop on their own, or follow `level` or an `AnalyserNode` when given
 * one; thinking is a pulse travelling across. Colour is `currentColor`, so a
 * text class recolours it — `text-primary-foreground` inside a filled button.
 */
export function Waveform({
  state = "listening",
  level,
  analyser = null,
  bars = 5,
  className,
  "aria-label": ariaLabel,
}: WaveformProps) {
  const root = useRef<HTMLDivElement>(null);
  const count = Math.max(1, Math.round(bars));
  const hearing = state === "listening" || state === "speaking";
  const live = hearing && (analyser !== null || level !== undefined);

  // The frame loop reads the newest level without restarting on every render,
  // which at 60 updates a second would be most of what it did.
  const latest = useRef(level ?? 0);
  useEffect(() => {
    latest.current = level ?? 0;
  }, [level]);

  useEffect(() => {
    const element = root.current;
    if (!live || !element) return;
    const spans = Array.from(element.children) as HTMLElement[];
    const current = spans.map(() => 0.12);
    // Loudest bin in the middle, quieter ones outwards, so a voice fills the
    // row from the centre the way the envelope already suggests.
    const order = spans
      .map((_, index) => index)
      .toSorted((a, b) => Math.abs(a - (count - 1) / 2) - Math.abs(b - (count - 1) / 2));
    let bins: Uint8Array<ArrayBuffer> | null = null;
    let frame = 0;
    // The level-only wobble is decoration, so reduced motion holds each bar at
    // the level itself. A real spectrum still moves: that motion is the signal.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      let targets: number[];
      if (analyser) {
        if (bins?.length !== analyser.frequencyBinCount) {
          bins = new Uint8Array(analyser.frequencyBinCount);
        }
        analyser.getByteFrequencyData(bins);
        // Speech lives in the bottom third of the spectrum; above it is hiss.
        const span = Math.max(1, Math.floor(bins.length / 3 / count));
        targets = Array.from({ length: count }, () => 0);
        order.forEach((bar, rank) => {
          let sum = 0;
          for (let bin = 1 + rank * span; bin < 1 + (rank + 1) * span; bin++)
            sum += bins![bin] ?? 0;
          targets[bar] = Math.min(1, ((sum / span / 255) * 1.5) ** 0.9);
        });
      } else {
        // A bare level has no spectrum, so each bar wobbles around it on its own phase.
        const t = now / 1000;
        targets = spans.map(
          (_, index) =>
            latest.current *
            envelope(index, count) *
            (still ? 1 : 0.7 + 0.3 * Math.sin(t * 9 + index * 1.7)),
        );
      }
      spans.forEach((span, index) => {
        const target = Math.max(0.12, Math.min(1, targets[index] ?? 0));
        // Rise fast, fall slow: how a level meter reads, and it hides frame jitter.
        const rate = target > current[index]! ? 28 : 7;
        current[index]! += (target - current[index]!) * (1 - Math.exp(-dt * rate));
        span.style.scale = `1 ${current[index]!.toFixed(3)}`;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      for (const span of spans) span.style.scale = "";
    };
  }, [live, analyser, count]);

  return (
    <div
      ref={root}
      // An empty label means a caption beside it already says what it shows.
      role={ariaLabel === "" ? undefined : "img"}
      aria-hidden={ariaLabel === "" || undefined}
      aria-label={ariaLabel || label[state]}
      data-slot="waveform"
      data-state={state}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-[3px]",
        hearing ? "text-primary" : "text-muted-foreground",
        className,
      )}
    >
      {Array.from({ length: count }, (_, index) => {
        const shape = envelope(index, count);
        const animation =
          live || state === "idle"
            ? undefined
            : state === "thinking"
              ? `waveform-travel ${loop.thinking}ms ease-in-out ${(-loop.thinking * (count - index)) / count}ms infinite`
              : // Scattered phases, not a sweep: a stagger in order reads as a loader.
                `loader-bar ${loop[state]}ms ease-in-out ${-((index * 0.37) % 1) * loop[state]}ms infinite`;
        return (
          <span
            key={index}
            aria-hidden
            className={cn(
              "w-[3px] origin-center rounded-full bg-current",
              // The frame loop already eases; a transition on top would lag it.
              !live && "transition-[scale] duration-standard ease-standard",
            )}
            style={{
              height: live ? "100%" : `${shape * 100}%`,
              scale: state === "idle" ? "1 0.3" : undefined,
              animation,
            }}
          />
        );
      })}
    </div>
  );
}
