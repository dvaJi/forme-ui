"use client";

import { useId, useState } from "react";

import { cn } from "../../lib/cn";

export interface DonutSlice {
  label: string;
  value: number;
}

export interface DonutChartProps {
  /** Five slices or fewer reads best; fold the tail into "Other". */
  data: readonly DonutSlice[];
  label: string;
  /** What the centre says about the total: "Visitors", "Spend". */
  totalLabel?: string;
  formatValue?: (value: number) => string;
  /** The ring's outer diameter in pixels. */
  size?: number;
  className?: string;
}

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });

/**
 * Part of a whole, as a ring with the total in the middle.
 *
 * Slices are separated by a 2px gap in the surface colour rather than an
 * outline, and the legend is the interactive part: each row is a button, so
 * hovering or tabbing through it lifts its slice and puts that slice's value in
 * the centre. The legend carries the values in text too, so nothing is ever
 * colour alone.
 */
export function DonutChart({
  data,
  label,
  totalLabel = "Total",
  formatValue = (value) => value.toLocaleString("en-US"),
  size = 168,
  className,
}: DonutChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const total = data.reduce((sum, slice) => sum + slice.value, 0) || 1;
  const outer = size / 2;
  const inner = outer * 0.7;
  const maskId = useId();

  // Each slice starts where the ones before it end.
  const arcs = data.map((slice, i) => {
    const before = data.slice(0, i).reduce((sum, entry) => sum + entry.value, 0);
    const start = -Math.PI / 2 + (before / total) * Math.PI * 2;
    return { start, end: start + (slice.value / total) * Math.PI * 2 };
  });

  const current = active === null ? null : data[active];

  return (
    <figure
      data-slot="donut-chart"
      aria-label={label}
      className={cn("flex flex-wrap items-center gap-6", className)}
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} aria-hidden className="block">
          {/* The slices sweep in clockwise from twelve o'clock on first paint: a
              ring stroke in the mask draws itself, revealing what is under it.
              The slices stay whole paths, so hover and focus are untouched. */}
          <mask id={maskId}>
            <circle
              cx={outer}
              cy={outer}
              r={(outer + inner) / 2}
              fill="none"
              stroke="white"
              strokeWidth={outer - inner + outer * 0.1}
              pathLength={1}
              strokeDasharray={1}
              transform={`rotate(-90 ${outer} ${outer})`}
              className="animate-[draw_var(--duration-data)_var(--ease-standard)_both]"
            />
          </mask>
          <g mask={`url(#${maskId})`}>
            {arcs.map((arc, i) => (
              <path
                key={data[i]?.label}
                d={ring(outer, outer, outer, inner, arc.start, arc.end)}
                fill={`var(--chart-${i + 1})`}
                className="stroke-card transition-[opacity,transform] duration-fast"
                strokeWidth={2}
                opacity={active !== null && active !== i ? 0.35 : 1}
                style={{
                  transformOrigin: "center",
                  transform: active === i ? "scale(1.03)" : undefined,
                }}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
              />
            ))}
          </g>
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <p className="text-caption-1-regular text-muted-foreground">
            {current ? current.label : totalLabel}
          </p>
          <p className="text-title-1-semibold tracking-[-0.02em]">
            {formatValue(current ? current.value : total)}
          </p>
        </div>
      </div>

      <ul className="flex min-w-40 flex-1 flex-col gap-0.5">
        {data.map((slice, i) => (
          <li key={slice.label}>
            <button
              type="button"
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-start",
                active === i && "bg-accent",
              )}
            >
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-sm"
                style={{ background: `var(--chart-${i + 1})` }}
              />
              <span className="min-w-0 flex-1 truncate text-body-2-regular text-foreground">
                {slice.label}
              </span>
              <span className="text-body-2-medium tabular-nums text-foreground">
                {formatValue(slice.value)}
              </span>
              <span className="w-12 text-end text-caption-1-regular tabular-nums text-muted-foreground">
                {percent.format(slice.value / total)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** An annular sector. A full circle is drawn as two halves, which SVG arcs need. */
function ring(cx: number, cy: number, r: number, ri: number, start: number, end: number): string {
  if (end - start >= Math.PI * 2 - 1e-6) {
    const mid = start + Math.PI;
    return `${ring(cx, cy, r, ri, start, mid)}${ring(cx, cy, r, ri, mid, end)}`;
  }
  const large = end - start > Math.PI ? 1 : 0;
  const point = (radius: number, a: number) =>
    `${cx + radius * Math.cos(a)},${cy + radius * Math.sin(a)}`;
  return `M${point(r, start)}A${r},${r} 0 ${large} 1 ${point(r, end)}L${point(ri, end)}A${ri},${ri} 0 ${large} 0 ${point(ri, start)}Z`;
}
