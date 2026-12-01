"use client";

import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";

import { cn } from "../../lib/cn";
import { Button } from "../button/button";

export interface Suggestion {
  id: string;
  title: string;
  description?: ReactNode;
  /** Who suggested it: an agent, a reviewer, a bot. */
  author?: { name: string; icon?: ReactNode };
  /** A short fact in the corner: "+12 −3", a file name, "now". */
  meta?: ReactNode;
  /** Checks run against it. Drawn as a split bar. */
  checks?: { passed: number; failed?: number };
}

export interface SuggestionStackProps {
  suggestions: readonly Suggestion[];
  onApply?: (suggestion: Suggestion) => void;
  onDismiss?: (suggestion: Suggestion) => void;
  /** Heading above the stack, e.g. "Suggestions for #5347". */
  title?: ReactNode;
  applyLabel?: string;
  dismissLabel?: string;
  /** Shown when every suggestion has been answered. */
  empty?: ReactNode;
  className?: string;
}

type Direction = 1 | -1;

/** How far a card is dragged before letting go answers it. */
const COMMIT = 96;
/** Cards drawn behind the front one. */
const DEPTH = 2;

/**
 * An agent's suggestions, one at a time.
 *
 * The front card is the one being decided; the next two peek out behind it,
 * so you can see how many are coming. Apply or Skip, or drag the card right
 * or left past a threshold. It flies off that way and the stack steps
 * forward. A drag that stops short springs back, with the answer it would
 * give fading in at the corner as you pull. Every outcome is announced.
 *
 * The stack keeps its own queue: hand it the suggestions, and hear back
 * through `onApply` and `onDismiss`. Reduced motion keeps the steps and drops
 * the travel.
 */
export function SuggestionStack({
  suggestions,
  onApply,
  onDismiss,
  title,
  applyLabel = "Apply",
  dismissLabel = "Skip",
  empty,
  className,
}: SuggestionStackProps) {
  const [answered, setAnswered] = useState<ReadonlySet<string>>(() => new Set());
  const [leaving, setLeaving] = useState<{
    id: string;
    direction: Direction;
    from: number;
  } | null>(null);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");
  const start = useRef(0);

  const queue = suggestions.filter((suggestion) => !answered.has(suggestion.id));
  const front = queue[0];

  // The card that left stays a moment longer, to be seen leaving.
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => setLeaving(null), 220);
    return () => clearTimeout(timer);
  }, [leaving]);

  function answer(direction: Direction) {
    if (!front) return;
    setLeaving({ id: front.id, direction, from: drag });
    setAnswered((current) => new Set(current).add(front.id));
    setDrag(0);
    const left = queue.length - 1;
    setMessage(
      `${direction === 1 ? "Applied" : "Skipped"} “${front.title}”. ${
        left ? `${left} left.` : "That was the last one."
      }`,
    );
    if (direction === 1) onApply?.(front);
    else onDismiss?.(front);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || (event.target as Element).closest("button, a, input")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = event.clientX;
    setDragging(true);
  }
  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragging) setDrag(event.clientX - start.current);
  }
  function onPointerEnd() {
    if (!dragging) return;
    setDragging(false);
    if (Math.abs(drag) >= COMMIT) answer(drag > 0 ? 1 : -1);
    else setDrag(0);
  }

  const leavingCard = leaving
    ? suggestions.find((suggestion) => suggestion.id === leaving.id)
    : undefined;
  const total = suggestions.length;
  const position = total - queue.length + 1;

  return (
    <section
      data-slot="suggestion-stack"
      aria-label={typeof title === "string" ? title : "Suggestions"}
      className={cn("flex w-full max-w-md flex-col gap-3", className)}
    >
      {title || total ? (
        <div className="flex items-center justify-between gap-3 px-1">
          {title ? <h3 className="text-body-semibold text-foreground">{title}</h3> : <span />}
          <span className="text-caption-1-regular text-muted-foreground tnum">
            {queue.length ? `${queue.length} left` : "Done"}
          </span>
        </div>
      ) : null}

      {/* One grid cell holds every card, so the stack is as tall as its
          tallest card; the padding is where the cards behind peek out. */}
      <div className="grid pt-5 *:col-start-1 *:row-start-1">
        {queue
          .slice(0, DEPTH + 1)
          .toReversed()
          .map((suggestion) => {
            const depth = queue.indexOf(suggestion);
            const isFront = depth === 0;
            return (
              <div
                key={suggestion.id}
                inert={!isFront}
                aria-hidden={!isFront || undefined}
                onPointerDown={isFront ? onPointerDown : undefined}
                onPointerMove={isFront ? onPointerMove : undefined}
                onPointerUp={isFront ? onPointerEnd : undefined}
                onPointerCancel={isFront ? onPointerEnd : undefined}
                className={cn(
                  "origin-top touch-pan-y",
                  dragging && isFront
                    ? "cursor-grabbing"
                    : "transition-[translate,scale,rotate,opacity] duration-enter ease-standard motion-reduce:transition-none",
                  isFront ? "cursor-grab" : "pointer-events-none",
                )}
                style={
                  isFront
                    ? { translate: `${drag}px 0`, rotate: `${drag / 28}deg` }
                    : {
                        translate: `0 ${-depth * 10}px`,
                        scale: `${1 - depth * 0.05}`,
                        opacity: depth === 1 ? 0.7 : 0.4,
                      }
                }
              >
                <Card
                  suggestion={suggestion}
                  position={isFront ? `${position} of ${total}` : undefined}
                  hint={isFront ? drag : 0}
                  applyLabel={applyLabel}
                  dismissLabel={dismissLabel}
                  onApply={() => answer(1)}
                  onDismiss={() => answer(-1)}
                />
              </div>
            );
          })}

        {leavingCard && leaving ? (
          <div
            key={`${leaving.id}-leaving`}
            aria-hidden
            inert
            className="pointer-events-none animate-fling-out motion-reduce:animate-fade-out"
            style={{
              ["--fling-direction" as string]: leaving.direction,
              ["--fling-from" as string]: `${leaving.from}px`,
              ["--fling-rotate" as string]: `${leaving.from / 28}deg`,
            }}
          >
            <Card suggestion={leavingCard} hint={leaving.direction * COMMIT} />
          </div>
        ) : null}

        {!front ? (
          <div className="flex animate-enter flex-col items-center gap-2 rounded-xl border border-dashed border-border px-6 py-10 text-center">
            {empty ?? (
              <>
                <span className="grid size-8 place-items-center rounded-full bg-success-subtle text-success-strong">
                  <Check aria-hidden className="size-4" />
                </span>
                <p className="text-body-2-medium text-foreground">All caught up</p>
                <p className="text-caption-1-regular text-muted-foreground">
                  Every suggestion has an answer.
                </p>
              </>
            )}
          </div>
        ) : null}
      </div>

      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </section>
  );
}

function Card({
  suggestion,
  position,
  hint,
  applyLabel = "Apply",
  dismissLabel = "Skip",
  onApply,
  onDismiss,
}: {
  suggestion: Suggestion;
  position?: string;
  /** The drag distance, which fades in the answer it would give. */
  hint: number;
  applyLabel?: string;
  dismissLabel?: string;
  onApply?: () => void;
  onDismiss?: () => void;
}) {
  const { author, checks } = suggestion;
  const failed = checks?.failed ?? 0;
  const checksTotal = checks ? checks.passed + failed : 0;
  const strength = Math.min(1, Math.abs(hint) / COMMIT);

  return (
    <article className="relative flex flex-col gap-3 rounded-xl floating p-4 select-none">
      <span
        aria-hidden
        className={cn(
          "absolute top-4 end-4 rounded-full px-2 py-0.5 text-caption-2-semibold",
          hint >= 0 ? "bg-success-subtle text-success-strong" : "bg-muted text-muted-foreground",
        )}
        style={{ opacity: strength }}
      >
        {hint >= 0 ? applyLabel : dismissLabel}
      </span>

      <div className="flex items-center gap-2 pe-16">
        {author ? (
          <>
            <span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground [&_svg]:size-3.5">
              {author.icon ?? author.name.slice(0, 1)}
            </span>
            <span className="truncate text-caption-1-medium text-foreground">{author.name}</span>
          </>
        ) : null}
        {suggestion.meta ? (
          <span
            className="truncate font-mono text-caption-1-regular text-muted-foreground tnum"
            style={{ opacity: 1 - strength }}
          >
            {suggestion.meta}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <h4 className="text-body-medium text-foreground">{suggestion.title}</h4>
        {suggestion.description ? (
          <div className="text-body-2-regular text-muted-foreground">{suggestion.description}</div>
        ) : null}
      </div>

      {checks && checksTotal ? (
        <div className="flex flex-col gap-1.5">
          <div aria-hidden className="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
            <span
              className="h-full origin-left animate-grow-x rounded-full bg-success"
              style={{ width: `${(checks.passed / checksTotal) * 100}%` }}
            />
            {failed ? (
              <span className="h-full flex-1 origin-left animate-grow-x rounded-full bg-destructive" />
            ) : null}
          </div>
          <p className="flex items-center gap-3 text-caption-1-regular text-muted-foreground tnum">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="size-1.5 rounded-full bg-success" />
              {checks.passed} passed
            </span>
            {failed ? (
              <span className="inline-flex items-center gap-1.5 text-destructive-strong">
                <span aria-hidden className="size-1.5 rounded-full bg-destructive" />
                {failed} failed
              </span>
            ) : null}
          </p>
        </div>
      ) : null}

      <div className="flex items-center gap-2 pt-1">
        {position ? (
          <span className="me-auto text-caption-1-regular text-muted-foreground tnum">
            {position}
          </span>
        ) : (
          <span className="me-auto" />
        )}
        <Button variant="secondary" size="small" leadingIcon={X} onClick={onDismiss}>
          {dismissLabel}
        </Button>
        <Button size="small" leadingIcon={Check} onClick={onApply}>
          {applyLabel}
        </Button>
      </div>
    </article>
  );
}
