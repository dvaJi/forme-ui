"use client";

import { useRef } from "react";
import type { ComponentProps, PointerEvent } from "react";

import { cn } from "../../lib/cn";

/**
 * A card lit by the pointer.
 *
 * A soft wash of the accent follows the cursor across the surface, and a
 * brighter rim lights the stretch of border nearest to it — the effect that
 * makes a grid of cards feel like one lit surface rather than twelve boxes.
 *
 * The position is written to two custom properties on the element, not to
 * React state, so tracking the pointer costs no renders at all. Without a
 * pointer (touch, keyboard) the card is simply a card; with keyboard focus
 * inside it the rim lights from the centre, so focus is never quieter than hover.
 */
export function SpotlightCard({
  className,
  children,
  onPointerMove,
  ...props
}: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  function track(event: PointerEvent<HTMLDivElement>) {
    const node = ref.current;
    if (node && event.pointerType !== "touch") {
      const box = node.getBoundingClientRect();
      node.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
      node.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
    }
    onPointerMove?.(event);
  }

  return (
    <div
      ref={ref}
      data-slot="spotlight-card"
      onPointerMove={track}
      className={cn(
        "group/spot relative isolate overflow-hidden rounded-xl border border-border bg-card lit edge text-card-foreground [--spot-x:50%] [--spot-y:50%]",
        // The wash across the surface.
        "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:opacity-0 before:transition-opacity before:duration-standard",
        "before:bg-[radial-gradient(28rem_circle_at_var(--spot-x)_var(--spot-y),color-mix(in_oklch,var(--primary)_14%,transparent),transparent_45%)]",
        "hover:before:opacity-100 has-[:focus-visible]:before:opacity-100",
        // The rim: the same light, masked down to a one-pixel ring.
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:p-px after:opacity-0 after:transition-opacity after:duration-standard",
        "after:bg-[radial-gradient(18rem_circle_at_var(--spot-x)_var(--spot-y),color-mix(in_oklch,var(--primary)_80%,white),transparent_50%)]",
        "after:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
        "hover:after:opacity-100 has-[:focus-visible]:after:opacity-100",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
