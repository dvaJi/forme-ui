import { useId, type ComponentProps } from "react";

import { cn } from "../../lib/cn";

export interface DotPatternProps extends Omit<ComponentProps<"svg">, "children"> {
  /** Distance between dot centres, in pixels. */
  spacing?: number;
  /** Dot radius, in pixels. */
  radius?: number;
  /** Fades the pattern out towards the edges, so content in the middle reads first. */
  fade?: boolean;
}

/**
 * A field of dots behind content: a hero, an empty state, a feature tile.
 *
 * One SVG pattern tile repeated by the browser, so a full-screen field costs
 * one element rather than thousands, and it renders on the server. The dots are
 * `currentColor`, so a text token recolours them. It fills its nearest
 * positioned parent and never takes the pointer.
 */
export function DotPattern({
  spacing = 16,
  radius = 1,
  fade = true,
  className,
  ...props
}: DotPatternProps) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      data-slot="dot-pattern"
      className={cn(
        "pointer-events-none absolute inset-0 size-full text-muted-foreground/40",
        fade && "[mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]",
        className,
      )}
      {...props}
    >
      <defs>
        <pattern id={id} width={spacing} height={spacing} patternUnits="userSpaceOnUse">
          <circle cx={spacing / 2} cy={spacing / 2} r={radius} fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
