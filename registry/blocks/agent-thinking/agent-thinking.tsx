"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { useEffect, useRef, useState } from "react";

import { Button } from "../../components/button/button";
import { Loader } from "../../components/loader/loader";
import type { LoaderVariant } from "../../components/loader/loader";
import { cn } from "../../lib/cn";

export interface AgentThinkingProps {
  /**
   * What the agent is doing right now: "Reading billing.ts", "Searching the
   * docs". Every change is kept as a step in the trail.
   */
  activity: string;
  /** True once the agent has finished. The timer stops and the row becomes a summary. */
  done?: boolean;
  /** The indicator beside the activity. */
  variant?: LoaderVariant;
  /** Shows a Stop button while the agent works. */
  onStop?: () => void;
  className?: string;
}

interface Step {
  label: string;
  start: number;
}

interface Line {
  key: string;
  text: string;
}

function seconds(ms: number) {
  const total = Math.max(0, ms) / 1000;
  if (total < 60) return `${total.toFixed(1)}s`;
  return `${Math.floor(total / 60)}m ${Math.floor(total % 60)}s`;
}

/**
 * The line above a chat composer while an agent works: what it is doing, for
 * how long, and — one click away — everything it has done so far.
 *
 * You hand it the current activity and it keeps the history itself: each new
 * `activity` closes the previous step with its duration and opens the next, so
 * a stream of status strings becomes a timed trail with no bookkeeping on your
 * side. When `done`, the line reads "Worked for 14.2s across 5 steps".
 *
 * Every change is shown arriving rather than swapped:
 * - the activity rolls: the old label leaves up through its slot as the new
 *   one rises into it, and a band of light crosses it while the agent works;
 * - in the open trail, a new step opens its own height, the rail draws down to
 *   it and the step it replaced ticks itself off;
 * - when the agent finishes, the indicator becomes a check that draws itself.
 *
 * Screen readers hear each new activity once, politely. The ticking timer is
 * hidden from them, because a clock announced ten times a second is noise.
 */
export function AgentThinking({
  activity,
  done = false,
  variant = "wave",
  onStop,
  className,
}: AgentThinkingProps) {
  // Milliseconds since mount, from a clock that ticks while the agent works and
  // stops when it is done. Steps are stamped with it during render, which keeps
  // render pure: the clock is state, not a call to the system timer.
  const [now, setNow] = useState(0);
  const origin = useRef<number | null>(null);
  const [steps, setSteps] = useState<Step[]>(() => [{ label: activity, start: 0 }]);

  // A new activity closes the current step and opens the next; a repeated one
  // continues the step it is already in.
  if (steps[steps.length - 1]?.label !== activity) {
    setSteps([...steps, { label: activity, start: now }]);
  }

  useEffect(() => {
    if (done) return;
    origin.current ??= performance.now();
    const timer = setInterval(() => setNow(performance.now() - (origin.current ?? 0)), 100);
    return () => clearInterval(timer);
  }, [done]);

  const count = steps.length;
  const summary = `Worked for ${seconds(now)}${count > 1 ? ` across ${count} steps` : ""}`;

  // The label on show and the one leaving. Both sit in the same grid cell, so
  // the old label can roll out while the new one rolls in.
  const line: Line = done ? { key: "done", text: summary } : { key: activity, text: activity };
  const [shown, setShown] = useState(line.key);
  const [leaving, setLeaving] = useState<Line | null>(null);
  const [previousText, setPreviousText] = useState(line.text);
  if (shown !== line.key) {
    setLeaving({ key: shown, text: previousText });
    setShown(line.key);
  }
  if (previousText !== line.text) setPreviousText(line.text);

  // Steps that existed when the trail was opened are measured into the panel's
  // own opening; only the ones that arrive while it is open animate themselves.
  const [seen, setSeen] = useState(count);
  const arrived = (index: number) => index >= seen;

  return (
    <Collapsible.Root
      data-slot="agent-thinking"
      onOpenChange={(open) => {
        if (open) setSeen(count);
      }}
      className={cn("flex flex-col", className)}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Collapsible.Trigger className="group flex min-w-0 cursor-pointer items-center gap-2.5 rounded-md py-1 text-body-2-medium text-muted-foreground hover:text-foreground">
          {done ? (
            <span
              aria-hidden
              className="grid size-4 shrink-0 animate-pop-in place-items-center rounded-full bg-success text-background"
            >
              <svg viewBox="0 0 16 16" className="size-2.5">
                <path
                  d="m3.5 8.5 3 3 6-7"
                  pathLength={1}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-draw [stroke-dasharray:1] [animation-delay:var(--duration-fast)]"
                />
              </svg>
            </span>
          ) : (
            <Loader variant={variant} label="" className="w-4 text-foreground" />
          )}

          {/* overflow-hidden makes the cell a slot: labels roll through its
              edges instead of over the row above. */}
          <span className="grid min-w-0 overflow-hidden *:col-start-1 *:row-start-1">
            {leaving ? (
              <span
                key={`out-${leaving.key}`}
                aria-hidden
                onAnimationEnd={(event) => {
                  if (event.target === event.currentTarget) setLeaving(null);
                }}
                className="min-w-0 animate-roll-out truncate"
              >
                {leaving.text}
              </span>
            ) : null}
            {/* The sweep sits on an inner span because the roll is an animation too. */}
            <span key={line.key} className="min-w-0 animate-roll-in truncate">
              <span className={done ? "text-foreground" : "text-sweep text-foreground"}>
                {line.text}
              </span>
            </span>
          </span>

          {done ? null : (
            <span aria-hidden className="shrink-0 font-mono text-caption-1-regular tnum">
              {seconds(now)}
            </span>
          )}
          <svg
            viewBox="0 0 16 16"
            aria-hidden
            className="size-3.5 shrink-0 transition-transform duration-standard ease-standard group-data-[panel-open]:rotate-90"
          >
            <path d="m6 4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="sr-only">, show steps</span>
        </Collapsible.Trigger>
        {onStop && !done ? (
          <Button
            variant="ghost"
            size="xs"
            className="ms-auto shrink-0 animate-fade-in"
            onClick={onStop}
          >
            Stop
          </Button>
        ) : null}
      </div>

      <p aria-live="polite" className="sr-only">
        {done ? summary : activity}
      </p>

      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-standard ease-standard data-[ending-style]:h-0 data-[starting-style]:h-0">
        <ol className="flex flex-col pt-2">
          {steps.map((step, index) => {
            const next = steps[index + 1];
            const running = !done && !next;
            return (
              <li
                key={index}
                aria-current={running ? "step" : undefined}
                className={cn("grid grid-rows-[1fr]", arrived(index) && "animate-row-in")}
              >
                <div className="flex min-h-0 gap-2.5 overflow-hidden">
                  {/* The rail: a node per step and a connector down to the next. */}
                  <div className="relative flex w-4 shrink-0 justify-center pt-0.5">
                    {running ? (
                      <span
                        aria-hidden
                        className="grid size-4 place-items-center rounded-full border border-border bg-card"
                      >
                        <span className="size-1.5 animate-pulse-soft rounded-full bg-foreground" />
                      </span>
                    ) : (
                      <svg
                        viewBox="0 0 16 16"
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground"
                      >
                        <path
                          d="m4 8.5 2.5 2.5 5.5-6"
                          pathLength={1}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={cn(
                            "[stroke-dasharray:1]",
                            arrived(index + 1) && "animate-draw",
                          )}
                        />
                      </svg>
                    )}
                    {next ? (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-5 bottom-0 w-px origin-top bg-border",
                          arrived(index + 1) && "animate-grow-y",
                        )}
                      />
                    ) : null}
                  </div>
                  <div
                    className={cn(
                      "flex min-w-0 flex-1 items-baseline gap-2 pb-2 text-body-2-regular",
                      running ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    <span className="min-w-0 truncate">{step.label}</span>
                    <span className="ms-auto shrink-0 font-mono text-caption-1-regular text-muted-foreground tnum">
                      {seconds((next?.start ?? now) - step.start)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
