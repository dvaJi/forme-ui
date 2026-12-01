import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface Step {
  title: ReactNode;
  description?: ReactNode;
}

export interface StepsProps extends ComponentProps<"ol"> {
  steps: readonly Step[];
  /** Zero-based index of the step in progress. Earlier steps render complete. */
  current: number;
  orientation?: "horizontal" | "vertical";
}

/**
 * Progress through a fixed sequence: onboarding, checkout, a setup wizard.
 *
 * An ordered list, with `aria-current="step"` on the active item and the state of
 * the others spelled out in visually hidden text. The connector between two steps
 * fills when the first of them is done, so the line reads as distance covered.
 *
 * Horizontal collapses to vertical below `sm`: four titles side by side at 360px
 * leaves each one a word wide.
 */
export function Steps({
  steps,
  current,
  orientation = "horizontal",
  className,
  ...props
}: StepsProps) {
  const horizontal = orientation === "horizontal";

  return (
    <ol
      data-slot="steps"
      className={cn(
        "flex flex-col gap-0",
        horizontal && "sm:flex-row sm:items-start sm:gap-3",
        className,
      )}
      {...props}
    >
      {steps.map((step, index) => {
        const state = index < current ? "complete" : index === current ? "current" : "upcoming";
        const last = index === steps.length - 1;

        return (
          <li
            key={index}
            aria-current={state === "current" ? "step" : undefined}
            data-state={state}
            className={cn("group relative flex gap-3", horizontal && "sm:flex-1 sm:flex-col")}
          >
            <div className={cn("flex flex-col items-center", horizontal && "sm:flex-row")}>
              <span
                className={cn(
                  "relative z-10 grid size-7 shrink-0 place-items-center rounded-full border text-caption-1-semibold tabular-nums",
                  state === "complete" && "border-primary bg-primary text-primary-foreground",
                  state === "current" &&
                    "border-primary bg-background text-brand ring-4 ring-brand-subtle",
                  state === "upcoming" &&
                    "border-control-border bg-background text-muted-foreground",
                )}
              >
                {state === "complete" ? (
                  <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
                    {/* Draws itself when the step completes, like a checkbox tick. */}
                    <path
                      d="m3.5 8.5 3 3 6-7"
                      pathLength={1}
                      strokeDasharray={1}
                      className="animate-draw"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              {!last ? (
                <span
                  aria-hidden
                  className={cn(
                    "relative my-1 min-h-6 w-px flex-1 overflow-hidden bg-border",
                    horizontal && "sm:mx-2 sm:my-0 sm:h-px sm:min-h-0 sm:w-auto",
                  )}
                >
                  {/* The fill travels from this step towards the next when it
                      completes, so the line shows distance covered. A scale, so
                      it is composited; CSS, so it needs no client boundary. */}
                  <span
                    className={cn(
                      "absolute inset-0 origin-top bg-primary transition-transform duration-enter ease-draw",
                      horizontal && "sm:origin-left sm:rtl:origin-right",
                      state === "complete"
                        ? "scale-100"
                        : cn("scale-y-0", horizontal && "sm:scale-x-0 sm:scale-y-100"),
                    )}
                  />
                </span>
              ) : null}
            </div>
            <div className={cn("grid gap-0.5 pb-6", horizontal && "sm:pb-0 sm:pe-4")}>
              <span
                className={cn(
                  "text-body-medium",
                  state === "upcoming" ? "text-muted-foreground" : "text-foreground",
                )}
              >
                {step.title}
                <span className="sr-only">
                  {state === "complete" ? " (complete)" : state === "current" ? " (current)" : ""}
                </span>
              </span>
              {step.description ? (
                <span className="text-caption-1-regular text-muted-foreground">
                  {step.description}
                </span>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
