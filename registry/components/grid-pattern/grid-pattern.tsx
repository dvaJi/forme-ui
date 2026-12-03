import { useId, type ComponentProps } from "react";

import { cn } from "../../lib/cn";

export interface GridPatternProps extends Omit<ComponentProps<"svg">, "children"> {
  /** Side of each grid square, in pixels. */
  cellSize?: number;
  /** Squares to fill, as [column, row] from the top left. Filled in `currentColor`. */
  cells?: readonly (readonly [number, number])[];
  /** Dashes the grid lines, as an SVG dash array such as "4 2". */
  dashed?: string;
  /** Fades the grid out towards the edges, so content in the middle reads first. */
  fade?: boolean;
}

/**
 * A hairline grid behind content, with a few squares filled if you want them:
 * a hero, a feature band, a blueprint-like section.
 *
 * The lines are one SVG pattern tile repeated by the browser, so it renders on
 * the server and costs no JavaScript. Lines take `border`; filled squares take
 * `currentColor` at a whisper, so a text token tints them.
 */
export function GridPattern({
  cellSize = 40,
  cells = [],
  dashed,
  fade = true,
  className,
  ...props
}: GridPatternProps) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      data-slot="grid-pattern"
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
      {cells.map(([column, row]) => (
        <rect
          key={`${column}:${row}`}
          x={column * cellSize + 1}
          y={row * cellSize + 1}
          width={cellSize - 1}
          height={cellSize - 1}
          fill="currentColor"
          fillOpacity={0.12}
        />
      ))}
    </svg>
  );
}
