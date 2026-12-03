"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from "react";

import { cn } from "../../lib/cn";

export interface AnimatedGridPatternProps extends Omit<ComponentProps<"svg">, "children"> {
  /** Side of each grid square, in pixels. */
  cellSize?: number;
  /** Squares lit at any moment. */
  count?: number;
  /** The brightest a lit square gets, 0–1. */
  maxOpacity?: number;
  /** Seconds for one square to light up and go out. */
  duration?: number;
  /** Dashes the grid lines, as an SVG dash array such as "4 2". */
  dashed?: string;
  /** Fades the grid out towards the edges, so content in the middle reads first. */
  fade?: boolean;
}

/**
 * A stable pseudo-random number in [0, 1) for a square's slot and run. Pure, so
 * a position is derived in render and the same on every render, and state only
 * has to count runs.
 */
function scatter(slot: number, run: number, axis: number) {
  let h =
    Math.imul(slot + 1, 0x9e3779b1) ^ Math.imul(run + 1, 0x85ebca6b) ^ Math.imul(axis, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    // The server renders the grid without squares; they arrive after measuring anyway.
    () => true,
  );
}

/**
 * A hairline grid where a few squares light up and go out, each reappearing
 * somewhere else: quiet activity behind a hero or a feature band.
 *
 * The lines are one SVG pattern. Each lit square is a rect playing the
 * `cell-blink` keyframe once; when it ends, the square moves and plays again,
 * so nothing runs on a JavaScript timer. Lines take `border`, squares take
 * `currentColor`. Under reduced motion only the grid is drawn.
 */
export function AnimatedGridPattern({
  cellSize = 40,
  count = 30,
  maxOpacity = 0.25,
  duration = 4,
  dashed,
  fade = true,
  className,
  ...props
}: AnimatedGridPatternProps) {
  const id = useId();
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const [grid, setGrid] = useState<{ columns: number; rows: number } | null>(null);
  // How many times each slot has lit; its position follows from the count.
  const [runs, setRuns] = useState<number[]>([]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const measure = () => {
      const { width, height } = svg.getBoundingClientRect();
      const columns = Math.ceil(width / cellSize);
      const rows = Math.ceil(height / cellSize);
      setGrid((current) =>
        current && current.columns === columns && current.rows === rows
          ? current
          : { columns, rows },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [cellSize]);

  const move = (slot: number) =>
    setRuns((current) => {
      const next = current.slice();
      next[slot] = (current[slot] ?? 0) + 1;
      return next;
    });

  const cells =
    grid && !reduced
      ? Array.from({ length: Math.max(0, Math.floor(count)) }, (_, slot) => {
          const run = runs[slot] ?? 0;
          return {
            slot,
            run,
            column: Math.floor(scatter(slot, run, 1) * grid.columns),
            row: Math.floor(scatter(slot, run, 2) * grid.rows),
          };
        })
      : [];

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      data-slot="animated-grid-pattern"
      className={cn(
        "pointer-events-none absolute inset-0 size-full text-muted-foreground",
        fade && "[mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]",
        className,
      )}
      {...props}
    >
      <defs>
        <pattern id={id} width={cellSize} height={cellSize} patternUnits="userSpaceOnUse">
          {/* The top and left edge of each tile: the grid is these, repeated. */}
          <path
            d={`M.5 ${cellSize}V.5H${cellSize}`}
            fill="none"
            stroke="var(--border)"
            strokeDasharray={dashed}
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      {cells.map((cell) => (
        <rect
          // A square is its slot plus its run: a new run remounts and replays the keyframe.
          key={`${cell.slot}-${cell.run}`}
          x={cell.column * cellSize + 1}
          y={cell.row * cellSize + 1}
          width={cellSize - 1}
          height={cellSize - 1}
          fill="currentColor"
          opacity={0}
          // The first runs are staggered so the squares do not all light at once.
          className="animate-[cell-blink_var(--cell-duration)_ease-in-out_both]"
          style={{
            ["--cell-duration" as string]: `${duration}s`,
            ["--cell-opacity" as string]: maxOpacity,
            animationDelay:
              cell.run === 0 ? `${(cell.slot / cells.length) * duration}s` : undefined,
          }}
          onAnimationEnd={() => move(cell.slot)}
        />
      ))}
    </svg>
  );
}
