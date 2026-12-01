import type { ButtonHTMLAttributes } from "react";

import { cn } from "../../lib/cn";

export type MetalButtonVariant = "chrome" | "primary";
export type MetalButtonSize = "medium" | "small";

export interface MetalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `chrome` is brushed metal throughout; `primary` sets the accent in a chrome rim. */
  variant?: MetalButtonVariant;
  size?: MetalButtonSize;
  /** Seconds for the reflections to travel once round the rim. */
  duration?: number;
}

const faces = {
  chrome: "bg-metal-face text-foreground [text-shadow:0_1px_0_var(--metal-emboss)]",
  primary: "bg-button-primary text-primary-foreground",
} satisfies Record<MetalButtonVariant, string>;

const sizes = {
  medium: "h-9 gap-1.5 px-4 text-body-medium [&_svg]:size-4",
  small: "h-8 gap-1 px-3 text-body-medium [&_svg]:size-3.5",
} satisfies Record<MetalButtonSize, string>;

/**
 * A button machined from metal, for the one action a page is built around.
 *
 * A chrome rim holds a brushed face. The rim's reflections travel slowly round
 * it — a conic gradient turned by the `shine` keyframes, the same angle the
 * shine border uses — and on hover a glint crosses the face. Hover lifts the
 * face and press sinks it, instantly, like any other control; only the light
 * moves. The rim is 3px, so the face's 6px corners and the rim's 9px ones stay
 * concentric.
 *
 * Plain CSS in a server component, built from the metal tokens in
 * foundation.css. Reduced motion holds the reflections still and drops the
 * glint.
 */
export function MetalButton({
  variant = "chrome",
  size = "medium",
  duration = 8,
  type = "button",
  className,
  style,
  children,
  ...props
}: MetalButtonProps) {
  return (
    <button
      data-slot="metal-button"
      type={type}
      className={cn(
        "group/metal relative isolate inline-flex shrink-0 cursor-pointer rounded-[9px] p-[3px] select-none",
        "animate-[shine_var(--metal-duration)_linear_infinite] bg-metal-bezel motion-reduce:animate-none",
        "disabled:cursor-not-allowed disabled:opacity-40 disabled:[animation-play-state:paused]",
        className,
      )}
      style={{ ...style, ["--metal-duration" as string]: `${duration}s` }}
      {...props}
    >
      <span
        className={cn(
          "relative inline-flex w-full items-center justify-center overflow-hidden rounded-md whitespace-nowrap",
          faces[variant],
          sizes[size],
        )}
      >
        {/* The glint crosses on hover and is gone, not rewound, on leave. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_30%,var(--metal-sheen)_50%,transparent_70%)] group-hover/metal:translate-x-full group-hover/metal:transition-[translate] group-hover/metal:duration-data group-hover/metal:ease-standard group-disabled/metal:hidden motion-reduce:hidden"
        />
        <span className="relative inline-flex items-center gap-[inherit]">{children}</span>
      </span>
    </button>
  );
}
