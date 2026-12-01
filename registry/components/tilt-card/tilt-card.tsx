"use client";

import { useRef } from "react";
import type { ComponentProps, PointerEvent } from "react";

import { cn } from "../../lib/cn";

export interface TiltCardProps extends ComponentProps<"div"> {
  /** Maximum tilt in degrees at the card's edge. */
  max?: number;
  /** Adds a highlight that slides across the card as it tilts. */
  glare?: boolean;
}

/**
 * A card that leans toward the pointer, like a print held up to the light.
 *
 * The rotation and the glare are custom properties written straight to the
 * element on pointer move, and a CSS transition smooths between frames, so the
 * tilt costs no React renders. It settles back flat when the pointer leaves.
 * Touch and reduced motion get a flat card: tilting under a finger fights the
 * scroll, and a moving surface is exactly what reduced motion asks to avoid.
 */
export function TiltCard({
  max = 8,
  glare = true,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function move(event: PointerEvent<HTMLDivElement>) {
    const node = ref.current;
    if (
      node &&
      event.pointerType === "mouse" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const box = node.getBoundingClientRect();
      const px = (event.clientX - box.left) / box.width;
      const py = (event.clientY - box.top) / box.height;
      node.style.setProperty("--tilt-x", `${(0.5 - py) * max * 2}deg`);
      node.style.setProperty("--tilt-y", `${(px - 0.5) * max * 2}deg`);
      node.style.setProperty("--glare-x", `${px * 100}%`);
      node.style.setProperty("--glare-y", `${py * 100}%`);
      node.dataset.tilting = "";
    }
    onPointerMove?.(event);
  }

  function leave(event: PointerEvent<HTMLDivElement>) {
    const node = ref.current;
    if (node) {
      node.style.setProperty("--tilt-x", "0deg");
      node.style.setProperty("--tilt-y", "0deg");
      delete node.dataset.tilting;
    }
    onPointerLeave?.(event);
  }

  return (
    <div className="[perspective:900px]">
      <div
        ref={ref}
        data-slot="tilt-card"
        onPointerMove={move}
        onPointerLeave={leave}
        className={cn(
          "group/tilt relative overflow-hidden rounded-xl border border-border bg-card shadow-lg transition-transform duration-300 ease-(--ease-entrance) will-change-transform [transform:rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] data-[tilting]:duration-100",
          className,
        )}
        {...props}
      >
        {children}
        {glare ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_var(--glare-x,50%)_var(--glare-y,0%),oklch(100%_0_0/0.22),transparent_55%)] opacity-0 mix-blend-soft-light transition-opacity duration-300 group-data-[tilting]/tilt:opacity-100"
          />
        ) : null}
      </div>
    </div>
  );
}
