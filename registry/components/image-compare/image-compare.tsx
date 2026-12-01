"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface ImageCompareProps {
  /** Shown on the left of the divider. */
  before: ReactNode;
  /** Shown on the right of the divider. */
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Starting position of the divider, 0–100. */
  defaultPosition?: number;
  /** Accessible name for the divider. */
  label?: string;
  className?: string;
}

/**
 * Two versions of an image, split by a divider you drag: before and after an
 * edit, a design and its implementation, light and dark.
 *
 * Drag anywhere on the image, not just the handle — the handle is the
 * affordance, the whole surface is the target. The divider is a real slider to
 * assistive technology, so arrow keys nudge it by 1%, Page Up and Down by 10%,
 * and Home and End jump to the edges. The top image is revealed with
 * `clip-path`, which the browser composites without relayout.
 */
export function ImageCompare({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  defaultPosition = 50,
  label = "Comparison divider",
  className,
}: ImageCompareProps) {
  const [position, setPosition] = useState(defaultPosition);
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  function fromPointer(event: PointerEvent<HTMLDivElement>) {
    const box = frame.current?.getBoundingClientRect();
    if (!box) return;
    setPosition(Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100)));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowDown: -1,
      ArrowRight: 1,
      ArrowUp: 1,
      PageDown: -10,
      PageUp: 10,
    };
    let next: number | undefined;
    if (event.key in steps) next = position + (steps[event.key] ?? 0);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 100;
    if (next === undefined) return;
    event.preventDefault();
    setPosition(Math.min(100, Math.max(0, next)));
  }

  return (
    <div
      ref={frame}
      data-slot="image-compare"
      onPointerDown={(event) => {
        dragging.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        fromPointer(event);
      }}
      onPointerMove={(event) => dragging.current && fromPointer(event)}
      onPointerUp={() => {
        dragging.current = false;
      }}
      className={cn(
        "relative isolate cursor-ew-resize touch-pan-y overflow-hidden rounded-xl border border-border bg-muted select-none [&_img]:pointer-events-none [&_img]:block [&_img]:size-full [&_img]:object-cover",
        className,
      )}
    >
      <div className="size-full">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        {before}
      </div>

      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-caption-2-semibold text-white backdrop-blur-sm">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-caption-2-semibold text-white backdrop-blur-sm">
        {afterLabel}
      </span>

      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        aria-valuetext={`${Math.round(position)}% ${beforeLabel.toLowerCase()}`}
        onKeyDown={onKeyDown}
        className="group/handle absolute inset-y-0 z-10 w-10 -translate-x-1/2 outline-none"
        style={{ left: `${position}%` }}
      >
        <span
          aria-hidden
          className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_oklch(0%_0_0/0.4)]"
        />
        <span
          aria-hidden
          className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full border border-white/70 bg-white/90 text-black shadow-lg backdrop-blur transition-transform duration-fast group-hover/handle:scale-110 group-focus-visible/handle:ring-4 group-focus-visible/handle:ring-ring"
        >
          <svg
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 4 2 8l4 4M10 4l4 4-4 4" />
          </svg>
        </span>
      </div>
    </div>
  );
}
