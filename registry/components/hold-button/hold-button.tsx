"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface HoldButtonProps {
  children: ReactNode;
  onConfirm: () => void;
  /** Milliseconds the press must be held. */
  duration?: number;
  /** Label shown once confirmed, before it resets. */
  doneLabel?: ReactNode;
  variant?: "danger" | "primary";
  disabled?: boolean;
  className?: string;
}

/**
 * Press and hold to confirm. The fill sweeps across while the press lasts;
 * let go early and it drains back.
 *
 * For actions that are too serious for one click and too small for a dialog:
 * revoking a key, ending a call for everyone, wiping a cache. The hold is the
 * confirmation, so there is no second step to dismiss. Space and Enter hold it
 * from the keyboard, and the instruction is in the accessible description.
 */
export function HoldButton({
  children,
  onConfirm,
  duration = 1200,
  doneLabel = "Done",
  variant = "danger",
  disabled,
  className,
}: HoldButtonProps) {
  const hintId = useId();
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function start() {
    if (disabled || done) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      setDone(true);
      onConfirm();
      timer.current = setTimeout(() => setDone(false), 1800);
    }, duration);
  }

  function cancel() {
    if (!holding) return;
    clearTimeout(timer.current);
    setHolding(false);
  }

  const danger = variant === "danger";

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        aria-describedby={hintId}
        data-holding={holding || undefined}
        data-done={done || undefined}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          start();
        }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        onKeyDown={(event) => {
          if ((event.key === " " || event.key === "Enter") && !event.repeat) {
            event.preventDefault();
            start();
          }
        }}
        onKeyUp={(event) => {
          if (event.key === " " || event.key === "Enter") cancel();
        }}
        onContextMenu={(event) => event.preventDefault()}
        className={cn(
          "group/hold relative isolate inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-md border px-3.5 text-body-medium select-none [-webkit-touch-callout:none] disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4",
          danger
            ? "border-transparent bg-destructive-subtle text-destructive-strong"
            : "border-button-secondary bg-button-secondary text-foreground",
          "data-[done]:border-transparent data-[done]:bg-none data-[done]:bg-success-subtle data-[done]:text-success-strong",
          className,
        )}
        style={{ ["--hold-duration" as string]: `${duration}ms` }}
      >
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 -z-10 origin-left scale-x-0 transition-transform duration-fast ease-standard",
            "group-data-[holding]/hold:scale-x-100 group-data-[holding]/hold:duration-(--hold-duration) group-data-[holding]/hold:ease-linear",
            danger ? "bg-destructive/25" : "bg-brand-subtle",
          )}
        />
        {done ? doneLabel : children}
      </button>
      <span id={hintId} className="sr-only">
        Press and hold to confirm.
      </span>
    </>
  );
}
