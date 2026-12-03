"use client";

import { useEffect, useRef, type ComponentProps } from "react";

import { cn } from "../../lib/cn";

export interface FlickeringGridProps extends Omit<ComponentProps<"div">, "children"> {
  /** Side of each square, in pixels. */
  cellSize?: number;
  /** Space between squares, in pixels. */
  gap?: number;
  /** Share of squares that change in a second, 0–1. */
  rate?: number;
  /** The brightest a square gets, 0–1. */
  maxOpacity?: number;
  /** Fades the grid out towards the edges, so content in the middle reads first. */
  fade?: boolean;
}

// Thirty frames a second is plenty for a flicker and half the work of sixty.
const FRAME_MS = 1000 / 30;

/**
 * A grid of small squares that brighten and dim at random, like a field of
 * indicator lights: the backdrop to a hero, a pricing band, a sign-in page.
 *
 * Drawn on one canvas, so thousands of squares cost one element. The colour is
 * the element's `currentColor`, read from the computed style on every frame,
 * so a text token recolours it and a theme switch follows without a reload. It
 * draws only while on screen, and under reduced motion it holds one still frame.
 */
export function FlickeringGrid({
  cellSize = 4,
  gap = 6,
  rate = 0.3,
  maxOpacity = 0.3,
  fade = true,
  className,
  ...props
}: FlickeringGridProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!host || !canvas || !context) return;

    const pitch = cellSize + gap;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let columns = 0;
    let rows = 0;
    let cells = new Float32Array(0);
    let ratio = 1;
    let color = "";
    let frame = 0;
    let last = 0;
    let visible = false;

    const draw = () => {
      color = getComputedStyle(canvas).color;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = color;
      const size = cellSize * ratio;
      for (let column = 0; column < columns; column++) {
        for (let row = 0; row < rows; row++) {
          context.globalAlpha = cells[column * rows + row]!;
          context.fillRect(column * pitch * ratio, row * pitch * ratio, size, size);
        }
      }
      context.globalAlpha = 1;
    };

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      columns = Math.ceil(width / pitch);
      rows = Math.ceil(height / pitch);
      cells = new Float32Array(columns * rows);
      for (let i = 0; i < cells.length; i++) cells[i] = Math.random() * maxOpacity;
      draw();
    };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = time - last;
      if (elapsed < FRAME_MS) return;
      last = time;
      if (motion.matches) {
        // Still, but a theme switch must still repaint.
        if (getComputedStyle(canvas).color !== color) draw();
        return;
      }
      const chance = (rate * Math.min(elapsed, 250)) / 1000;
      for (let i = 0; i < cells.length; i++)
        if (Math.random() < chance) cells[i] = Math.random() * maxOpacity;
      draw();
    };

    const start = () => {
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible) start();
      else stop();
    });
    viewObserver.observe(host);

    return () => {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
    };
  }, [cellSize, gap, rate, maxOpacity]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-slot="flickering-grid"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden text-muted-foreground",
        fade && "[mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]",
        className,
      )}
      {...props}
    >
      <canvas ref={canvasRef} className="size-full" />
    </div>
  );
}
