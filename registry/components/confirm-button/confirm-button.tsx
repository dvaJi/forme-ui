"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { duration, ease, spring } from "../../lib/motion";

export interface ConfirmButtonProps {
  /** The action, e.g. "Delete project". */
  children: ReactNode;
  /** The question shown once armed, e.g. "Delete forme-web?" */
  question?: ReactNode;
  /** The confirming button's label. Defaults to the action's own label. */
  confirmLabel?: ReactNode;
  onConfirm: () => void | Promise<void>;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/**
 * A destructive action that asks once, in place.
 *
 * The button grows into the question — "Delete forme-web? Cancel · Delete" —
 * instead of opening a dialog, so the confirmation appears where the eye
 * already is and costs one more click rather than a context switch. Focus lands
 * on Cancel, the safe choice, so a second Enter never deletes by accident; Esc
 * or moving focus away disarms it. While `onConfirm` runs, the confirm button
 * holds a spinner and the width stays put.
 *
 * For anything irreversible at scale — deleting an account, a whole workspace —
 * use a dialog that asks for the name. This is for the everyday delete.
 */
export function ConfirmButton({
  children,
  question = "Are you sure?",
  confirmLabel,
  onConfirm,
  icon,
  disabled,
  className,
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (armed) cancel.current?.focus();
  }, [armed]);

  function disarm(returnFocus = true) {
    setArmed(false);
    // Wait for the trigger to mount again before focusing it.
    if (returnFocus) requestAnimationFrame(() => trigger.current?.focus());
  }

  async function confirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      disarm();
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={root}
        layout
        transition={spring.snappy}
        data-slot="confirm-button"
        onKeyDown={(event) => {
          if (event.key === "Escape" && armed && !busy) {
            event.stopPropagation();
            disarm();
          }
        }}
        onBlur={(event) => {
          if (armed && !busy && !root.current?.contains(event.relatedTarget as Node | null)) {
            disarm(false);
          }
        }}
        className={cn(
          "inline-flex h-9 items-center overflow-hidden rounded-md border",
          armed
            ? "border-transparent bg-destructive-subtle ps-3 pe-1"
            : "border-button-secondary bg-button-secondary",
          className,
        )}
        // The radius repeats `rounded-md` inline because a layout animation scales
        // the box, and motion only counter-scales a radius it can read from style.
        // Without it the corners stretch mid-morph.
        style={{ borderRadius: 6 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {armed ? (
            <motion.div
              key="armed"
              initial={{ opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(4px)" }}
              transition={{ duration: duration.fast, ease: ease.standard }}
              className="flex items-center gap-2"
              role="group"
              aria-label="Confirm"
            >
              <span className="text-body-2-medium whitespace-nowrap text-foreground">
                {question}
              </span>
              <button
                ref={cancel}
                type="button"
                disabled={busy}
                onClick={() => disarm()}
                className="h-7 cursor-pointer rounded-md px-2.5 text-body-2-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                aria-busy={busy || undefined}
                onClick={confirm}
                className="relative h-7 cursor-pointer rounded-md bg-button-danger px-2.5 text-body-2-medium whitespace-nowrap text-destructive-foreground"
              >
                <span className={cn(busy && "opacity-0")}>{confirmLabel ?? children}</span>
                {busy ? (
                  <span className="absolute inset-0 grid place-items-center">
                    <svg viewBox="0 0 16 16" aria-hidden className="size-3.5 animate-spin">
                      <circle
                        cx="8"
                        cy="8"
                        r="6"
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity="0.3"
                        strokeWidth="2"
                      />
                      <path
                        d="M14 8a6 6 0 0 0-6-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                    </svg>
                  </span>
                ) : null}
              </button>
            </motion.div>
          ) : (
            <motion.button
              key="idle"
              ref={trigger}
              type="button"
              disabled={disabled}
              onClick={() => setArmed(true)}
              initial={{ opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(4px)" }}
              transition={{ duration: duration.fast, ease: ease.standard }}
              className="inline-flex h-full cursor-pointer items-center gap-1.5 px-3 text-body-medium whitespace-nowrap text-destructive disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4"
            >
              {icon}
              {children}
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </MotionConfig>
  );
}
