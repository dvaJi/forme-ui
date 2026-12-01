import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

export interface MarqueeProps extends ComponentProps<"div"> {
  /** Seconds for one full loop. Longer content wants a longer loop. */
  duration?: number;
  reverse?: boolean;
  /** Fades the ends into the background. */
  fade?: boolean;
  /** Accessible name for the region. */
  label: string;
}

/**
 * A row that scrolls forever: logos, testimonials, a ticker of features.
 *
 * The content renders twice and the track slides by exactly one copy, so the
 * loop has no seam. The second copy is hidden from assistive technology, so a
 * screen reader reads the list once. It pauses on hover and while anything in
 * it has focus — nobody can click a moving target — and with reduced motion it
 * stops and becomes a normal row that scrolls by hand. A server component: the
 * motion is a CSS animation, so it costs no JavaScript.
 */
export function Marquee({
  duration = 40,
  reverse = false,
  fade = true,
  label,
  className,
  children,
  style,
  ...props
}: MarqueeProps) {
  return (
    <div
      role="region"
      aria-label={label}
      data-slot="marquee"
      className={cn(
        "group/marquee flex overflow-hidden motion-reduce:overflow-x-auto",
        fade && "[mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]",
        className,
      )}
      style={{ ...style, ["--marquee-duration" as string]: `${duration}s` }}
      {...props}
    >
      {[0, 1].map((copy) => (
        <div
          key={copy}
          aria-hidden={copy === 1 || undefined}
          className={cn(
            "flex shrink-0 items-center gap-[var(--marquee-gap,1rem)] pe-[var(--marquee-gap,1rem)]",
            "animate-[marquee_var(--marquee-duration)_linear_infinite] group-hover/marquee:[animation-play-state:paused] group-has-[:focus-visible]/marquee:[animation-play-state:paused]",
            reverse && "[animation-direction:reverse]",
            "motion-reduce:animate-none",
            copy === 1 && "motion-reduce:hidden",
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
