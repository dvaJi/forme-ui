import type { ComponentProps, CSSProperties } from "react";

import { cn } from "../../lib/cn";

export interface ShineBorderProps extends Omit<ComponentProps<"div">, "color"> {
  /** Seconds for one lap of the beam. */
  duration?: number;
  /** The border's thickness in pixels. */
  borderWidth?: number;
  /** The beam's colour, as a token: `var(--primary)`, `var(--chart-3)`. */
  color?: string;
  /** Classes for the inner surface, where the content sits. */
  innerClassName?: string;
}

/**
 * A border with a beam running around it, for the one thing on the page that
 * should be found first: the recommended plan, the primary call to action.
 *
 * The ring is the wrapper's own background showing through its padding: a
 * hairline at rest, with a conic gradient over it whose bright head trails a
 * long fade, like a meteor. The beam turns by animating the gradient's start
 * angle (the `shine` keyframes in foundation.css), so it follows any shape, a pill
 * included, and ships no JavaScript. Reduced motion holds the beam still.
 */
export function ShineBorder({
  duration = 4,
  borderWidth = 2,
  color = "var(--primary)",
  className,
  innerClassName,
  children,
  style,
  ...props
}: ShineBorderProps) {
  return (
    <div
      data-slot="shine-border"
      className={cn("relative isolate rounded-xl bg-border p-(--shine-width)", className)}
      style={
        {
          ...style,
          "--shine-width": `${borderWidth}px`,
          "--shine-color": color,
          "--shine-duration": `${duration}s`,
        } as CSSProperties
      }
      {...props}
    >
      <span
        aria-hidden
        className="absolute inset-0 -z-10 animate-[shine_var(--shine-duration)_linear_infinite] rounded-[inherit] bg-[conic-gradient(from_var(--shine-angle),transparent_0%,transparent_60%,var(--shine-color)_100%)] motion-reduce:animate-none"
      />
      <div
        className={cn(
          "relative h-full rounded-[max(0px,calc(var(--radius-3xl)-var(--shine-width)))] bg-card text-card-foreground",
          innerClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}
