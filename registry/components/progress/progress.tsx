import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

export type ProgressRootProps = ComponentProps<typeof ProgressPrimitive.Root>;

export interface ProgressProps extends ProgressRootProps {
  /** Renders destructive: for a process the reader may want to stop. */
  destructive?: boolean;
  /** The visible label, announced by Base UI's own `Label` part. */
  label?: React.ReactNode;
}

/**
 * A determinate progress bar, with its label and value.
 *
 * Base UI exposes `Label` and `Value` as separate parts that describe the root,
 * so a screen reader announces both without the caller wiring `aria-*` by hand.
 * They are rendered here rather than left to the consumer, because a progress bar
 * without a visible value is a guess and one without a label is a guess about a
 * guess.
 *
 * `value` may be null while a task is starting, which Base UI treats as
 * indeterminate; the track renders at half opacity so it reads as waiting rather
 * than as stalled.
 */
export function Progress({ destructive, label, className, ...props }: ProgressProps) {
  const { value = null, min = 0, max = 100 } = props;
  // The fill is a full-width bar scaled along x rather than Base UI's
  // percentage width, so growth is composited instead of re-running layout.
  // Indeterminate (null) keeps Base UI's own rendering.
  const fraction =
    value === null || max <= min ? null : Math.min(1, Math.max(0, (value - min) / (max - min)));

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn("flex w-full flex-col gap-2", className)}
      {...props}
    >
      <div className="flex items-baseline justify-between gap-3">
        {label ? (
          <ProgressPrimitive.Label className="text-caption-1-medium text-foreground">
            {label}
          </ProgressPrimitive.Label>
        ) : null}
        <ProgressPrimitive.Value className="text-caption-1-regular tabular-nums text-muted-foreground" />
      </div>
      <ProgressPrimitive.Track className="h-1.5 w-full overflow-hidden rounded-full bg-muted well">
        <ProgressPrimitive.Indicator
          className={cn(
            "h-full rounded-full",
            fraction !== null &&
              "w-full! origin-left transition-transform duration-data ease-standard rtl:origin-right",
            destructive ? "bg-destructive" : "bg-meter",
          )}
          style={fraction === null ? undefined : { transform: `scaleX(${fraction})` }}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}
