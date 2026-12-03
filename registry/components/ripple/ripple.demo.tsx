"use client";

import { Mic, MicOff } from "lucide-react";
import { useState } from "react";

import { cn } from "../../lib/cn";
import { Ripple } from "./ripple";

// How far each meter bar jumps on a beat: uneven, like a voice.
const bars = [0.55, 0.9, 1, 0.7, 0.45];

export function RippleDemo() {
  const [listening, setListening] = useState(true);

  return (
    <div className="relative h-80 w-full overflow-hidden rounded-3xl border border-border bg-background">
      <Ripple speed={listening ? 1 : 0.25} intensity={listening ? 1 : 0.35}>
        <button
          type="button"
          aria-pressed={listening}
          aria-label={listening ? "Stop listening" : "Start listening"}
          onClick={() => setListening((value) => !value)}
          className={cn(
            "grid size-14 cursor-pointer place-items-center rounded-full",
            listening ? "bg-mark text-primary-foreground" : "bg-button-secondary text-foreground",
          )}
          // Driven by the beat Ripple writes each frame: a swell, a halo that flares, a ring that pushes out.
          style={
            listening
              ? {
                  scale: "calc(1 + var(--ripple-beat, 0) * 0.12)",
                  boxShadow:
                    "0 0 0 calc(var(--ripple-beat, 0) * 10px) color-mix(in oklab, var(--primary) 22%, transparent), 0 0 calc(10px + var(--ripple-beat, 0) * 30px) color-mix(in oklab, var(--primary) 55%, transparent)",
                }
              : undefined
          }
        >
          {listening ? (
            <Mic aria-hidden="true" className="size-6" />
          ) : (
            <MicOff aria-hidden="true" className="size-6" />
          )}
        </button>

        <div
          aria-live="polite"
          className="absolute top-full left-1/2 mt-5 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap"
        >
          {listening ? (
            <>
              <span aria-hidden="true" className="flex h-4 items-center gap-0.5">
                {bars.map((reach, index) => (
                  <span
                    // oxlint-disable-next-line react/no-array-index-key
                    key={index}
                    className="h-full w-0.5 origin-center rounded-full bg-primary"
                    style={{ scale: `1 calc(0.25 + var(--ripple-beat, 0) * ${reach * 0.75})` }}
                  />
                ))}
              </span>
              <span
                className="text-body-medium text-foreground"
                style={{ opacity: "calc(0.7 + var(--ripple-beat, 0) * 0.3)" }}
              >
                Listening
                <span aria-hidden="true">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="motion-safe:animate-pulse-soft"
                      style={{ animationDelay: `${dot * 200}ms` }}
                    >
                      .
                    </span>
                  ))}
                </span>
              </span>
            </>
          ) : (
            <span className="text-body-medium text-muted-foreground">Tap to listen</span>
          )}
        </div>
      </Ripple>
    </div>
  );
}
