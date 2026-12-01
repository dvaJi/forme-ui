"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useId, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";
import { duration, ease } from "../../lib/motion";

export type AlertVariant = "info" | "success" | "warning" | "destructive";

export interface AlertProps extends Omit<ComponentProps<"div">, "title" | "onAnimationStart"> {
  variant?: AlertVariant;
  title?: ReactNode;
  /** An icon element. Defaults to a glyph that matches the variant. */
  icon?: ReactNode;
  /** Buttons or links, placed on the right on wide screens and below on narrow ones. */
  action?: ReactNode;
  /** Renders a dismiss control. The alert animates out, then unmounts. */
  dismissible?: boolean;
  /** Controlled visibility. Pair with `onOpenChange`. */
  open?: boolean;
  /** Whether it starts visible when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the dismiss control is pressed, or when `open` is controlled and asked to change. */
  onOpenChange?: (open: boolean) => void;
  /** Focus this when dismissing hides the focused control; defaults to nothing moving. */
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}

/**
 * The tint is the status colour at a low strength, the text stays ink. A
 * saturated banner is loud enough that people stop reading it; a tint with a
 * coloured icon is noticed and still read.
 */
const variants = {
  info: "border-border bg-card lit edge [&_[data-slot=alert-icon]]:text-brand",
  success: "border-transparent bg-success-subtle [&_[data-slot=alert-icon]]:text-success",
  warning: "border-transparent bg-warning-subtle [&_[data-slot=alert-icon]]:text-warning",
  destructive:
    "border-transparent bg-destructive-subtle [&_[data-slot=alert-icon]]:text-destructive",
} satisfies Record<AlertVariant, string>;

/**
 * An inline message about the page or a part of it.
 *
 * `role="alert"` only for the destructive variant: it interrupts a screen reader,
 * which is right for "your card was declined" and wrong for "new features are
 * available". The others are `role="status"`, which waits its turn.
 *
 * **Dismissing is for messages that stay gone.** An alert wearing a close button
 * says the reader has dealt with it, so it collapses out of the flow rather than
 * vanishing: the content below slides up instead of jumping. For a message the
 * page will show again on the next load — a validation failure, an empty state —
 * leave `dismissible` off and let it stay put.
 *
 * The entrance and exit are skipped on first render (`initial={false}`), so an
 * alert that is present at page load is simply there; only a change after mount
 * animates. That is the difference between a message arriving and a page
 * painting.
 */
export function Alert({
  variant = "info",
  title,
  icon,
  action,
  dismissible = false,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  returnFocusRef,
  className,
  children,
  ...props
}: AlertProps) {
  const contentId = useId();
  const surface = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const controlled = controlledOpen !== undefined;
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const open = controlled ? controlledOpen : uncontrolled;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!controlled) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );

  const dismiss = useCallback(() => {
    // The close button is inside the alert, so removing it moves focus. Handing
    // it somewhere deliberate beats letting it fall to the body.
    if (surface.current?.contains(document.activeElement)) {
      returnFocusRef?.current?.focus({ preventScroll: true });
    }
    setOpen(false);
  }, [returnFocusRef, setOpen]);

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="alert"
          ref={surface}
          data-slot="alert"
          data-variant={variant}
          role={variant === "destructive" ? "alert" : "status"}
          // Height and opacity, so the content below closes the gap rather than
          // jumping when the message leaves the flow.
          initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0, marginBottom: 0 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto" }}
          exit={
            reduce
              ? { opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }
              : {
                  opacity: 0,
                  height: 0,
                  transition: {
                    height: { duration: duration.standard, ease: ease.exit },
                    opacity: { duration: duration.fast, ease: ease.exit },
                  },
                }
          }
          transition={
            reduce
              ? { duration: duration.fast }
              : {
                  height: { duration: duration.standard, ease: ease.entrance },
                  opacity: { duration: duration.fast },
                }
          }
          className="overflow-hidden empty:hidden"
        >
          <div
            className={cn(
              "flex flex-col gap-3 rounded-2xl border p-3.5 text-foreground sm:flex-row sm:items-start",
              variants[variant],
              className,
            )}
            {...props}
          >
            <div className="flex min-w-0 flex-1 gap-3">
              <span data-slot="alert-icon" className="mt-px shrink-0 [&_svg]:size-4">
                {icon ?? <StatusGlyph variant={variant} />}
              </span>
              <div className="grid min-w-0 gap-0.5">
                {title ? <p className="text-body-medium">{title}</p> : null}
                {children ? (
                  <div
                    id={contentId}
                    className="text-body-2-regular text-pretty text-muted-foreground"
                  >
                    {children}
                  </div>
                ) : null}
              </div>
            </div>

            {action || dismissible ? (
              <div className="flex shrink-0 items-start gap-1 ps-7 sm:ps-0">
                {action ? <div className="flex gap-2">{action}</div> : null}
                {dismissible ? (
                  <button
                    type="button"
                    aria-label="Dismiss"
                    aria-controls={contentId}
                    onClick={dismiss}
                    className="-me-1.5 grid size-7 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
                      <path
                        d="m4 4 8 8M12 4l-8 8"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* Drawn inline so the alert carries no icon dependency of its own. */
function StatusGlyph({ variant }: { variant: AlertVariant }) {
  const common = {
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (variant === "success") {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="6.25" />
        <path d="m5.5 8.25 1.75 1.75 3.25-3.5" />
      </svg>
    );
  }
  if (variant === "warning") {
    return (
      <svg {...common}>
        <path d="M7.13 2.5a1 1 0 0 1 1.74 0l5.2 9.25a1 1 0 0 1-.87 1.5H2.8a1 1 0 0 1-.87-1.5Z" />
        <path d="M8 6.25v2.75M8 11.1v.01" />
      </svg>
    );
  }
  if (variant === "destructive") {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="6.25" />
        <path d="M8 4.75v3.75M8 11.1v.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="8" cy="8" r="6.25" />
      <path d="M8 7.25v3.75M8 4.9v.01" />
    </svg>
  );
}
