"use client";

import { useEffect, useRef, type ComponentProps } from "react";

import { cn } from "../../lib/cn";

export interface SpotlightProps extends Omit<ComponentProps<"div">, "children"> {
  /** Diameter of the light, in pixels. */
  size?: number;
  /** Strength of the light at its centre, 0–1. */
  intensity?: number;
  /** Where the light rests before the pointer arrives and after it leaves, as percentages of the parent. */
  rest?: { x: number; y: number };
}

// Share of the remaining distance covered per frame: a short, soft trail.
const FOLLOW = 0.18;

/**
 * A soft light that follows the pointer across a section, and drifts back to
 * rest when the pointer leaves: a hero, a pricing band, a feature grid.
 *
 * It listens on its parent, since it never takes the pointer itself, and moves
 * by writing two custom properties from an animation frame, so following the
 * pointer never re-renders React. Touch has no hover to follow, and reduced
 * motion asks for stillness, so in both the light stays at rest. The light is
 * `currentColor`, so a text token tints it.
 */
export function Spotlight({
  size = 520,
  intensity = 0.14,
  rest = { x: 50, y: 30 },
  className,
  style,
  ...props
}: SpotlightProps) {
  const ref = useRef<HTMLDivElement>(null);
  const restX = rest.x;
  const restY = rest.y;

  useEffect(() => {
    const element = ref.current;
    const parent = element?.parentElement;
    if (!element || !parent) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Positions are in percent of the parent, so a resize never strands the light.
    const current = { x: restX, y: restY };
    const target = { x: restX, y: restY };
    let frame = 0;

    const paint = () => {
      element.style.setProperty("--spotlight-x", `${current.x}%`);
      element.style.setProperty("--spotlight-y", `${current.y}%`);
    };
    const step = () => {
      current.x += (target.x - current.x) * FOLLOW;
      current.y += (target.y - current.y) * FOLLOW;
      const settled =
        Math.abs(target.x - current.x) < 0.05 && Math.abs(target.y - current.y) < 0.05;
      if (settled) {
        current.x = target.x;
        current.y = target.y;
      }
      paint();
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    const follow = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || motion.matches) return;
      const box = parent.getBoundingClientRect();
      if (!box.width || !box.height) return;
      target.x = ((event.clientX - box.left) / box.width) * 100;
      target.y = ((event.clientY - box.top) / box.height) * 100;
      follow();
    };
    const onLeave = () => {
      target.x = restX;
      target.y = restY;
      if (motion.matches) {
        current.x = restX;
        current.y = restY;
        paint();
      } else follow();
    };

    paint();
    parent.addEventListener("pointermove", onMove);
    parent.addEventListener("pointerleave", onLeave);
    motion.addEventListener("change", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
      motion.removeEventListener("change", onLeave);
    };
  }, [restX, restY]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="spotlight"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden text-foreground",
        className,
      )}
      style={{
        ...style,
        ["--spotlight-x" as string]: `${restX}%`,
        ["--spotlight-y" as string]: `${restY}%`,
        backgroundImage: `radial-gradient(${size / 2}px circle at var(--spotlight-x) var(--spotlight-y), color-mix(in oklab, currentColor ${Math.round(intensity * 100)}%, transparent), transparent 100%)`,
      }}
      {...props}
    />
  );
}
