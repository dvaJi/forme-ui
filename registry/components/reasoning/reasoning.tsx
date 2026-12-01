"use client";

import { Brain } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import {
  Trace,
  TraceContent,
  TraceIcon,
  TraceItem,
  TraceTitle,
  TraceTrigger,
} from "../trace/trace";

export interface ReasoningProps {
  /** True while the model is still thinking. */
  streaming: boolean;
  /** Seconds spent thinking, for the summary once it is done. */
  duration?: number;
  children: ReactNode;
  className?: string;
}

/**
 * A model's visible thinking, folded away once the answer arrives.
 *
 * One Trace line: "Thinking" sweeps while the model works and becomes "Thought
 * for 4s" when it is done, so reasoning reads like every other step an agent
 * takes. It opens on its own while the model thinks — so the wait has something
 * in it — and closes on its own when it finishes, because by then the answer is
 * what the reader came for. If the reader opens or closes it themselves, it
 * stops doing either: a panel that snaps shut while someone is reading it is
 * worse than one that never moved.
 */
export function Reasoning({ streaming, duration, children, className }: ReasoningProps) {
  const [open, setOpen] = useState(streaming);
  const [touched, setTouched] = useState(false);
  const [previous, setPrevious] = useState(streaming);

  // Follow the stream until the reader takes over. Adjusting state during render
  // rather than in an effect, so the panel never paints a frame in the wrong state.
  if (previous !== streaming) {
    setPrevious(streaming);
    if (!touched) setOpen(streaming);
  }

  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!streaming) return;
    const started = Date.now();
    const timer = setInterval(() => setElapsed(Math.round((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [streaming]);

  const seconds = duration ?? elapsed;

  return (
    <Trace data-slot="reasoning" className={cn("-mx-1.5", className)}>
      <TraceItem
        status={streaming ? "running" : "done"}
        open={open}
        onOpenChange={(next) => {
          setTouched(true);
          setOpen(next);
        }}
      >
        <TraceTrigger className="w-fit">
          <TraceIcon>
            <Brain />
          </TraceIcon>
          <TraceTitle className="text-muted-foreground">
            {streaming ? "Thinking…" : `Thought for ${seconds}s`}
          </TraceTitle>
        </TraceTrigger>
        <TraceContent className="[&_p+p]:mt-2">{children}</TraceContent>
      </TraceItem>
    </Trace>
  );
}
