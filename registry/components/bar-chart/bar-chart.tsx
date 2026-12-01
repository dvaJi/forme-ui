"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { cn } from "../../lib/cn";

export interface BarSeries<Row> {
  key: keyof Row & string;
  label: string;
}

export interface BarChartProps<Row> {
  data: readonly Row[];
  /** The field that names each category. */
  index: keyof Row & string;
  /** One series is a plain column chart; more are grouped side by side. */
  series: readonly BarSeries<Row>[];
  label: string;
  height?: number;
  formatValue?: (value: number) => string;
  className?: string;
}

const MARGIN = { top: 12, right: 4, bottom: 28 };
const MAX_BAR = 24;
const GAP = 2;

/**
 * A column chart, single or grouped, in plain SVG.
 *
 * Columns are capped at 24px and never fill their slot — the air between groups
 * is what makes them read as groups. Each has a 4px rounded data end and a square
 * baseline, and touching columns in a group are separated by a 2px gap rather
 * than an outline. The category under the pointer (or the arrow keys) lifts and
 * its neighbours recede, and one tooltip lists every series in it.
 */
export function BarChart<Row extends Record<string, unknown>>({
  data,
  index,
  series,
  label,
  height = 240,
  formatValue = (value) => value.toLocaleString("en-US"),
  className,
}: BarChartProps<Row>) {
  const ref = useRef<HTMLDivElement>(null);
  const width = useWidth(ref);
  const [active, setActive] = useState<number | null>(null);

  const values = data.flatMap((row) => series.map((entry) => Number(row[entry.key]) || 0));
  const ticks = niceTicks(Math.max(1, ...values), 4);
  const top = ticks[ticks.length - 1] ?? 1;
  const left = Math.max(...ticks.map((tick) => formatValue(tick).length)) * 6.5 + 12;

  const plotWidth = Math.max(0, width - left - MARGIN.right);
  const plotHeight = height - MARGIN.top - MARGIN.bottom;
  const band = plotWidth / Math.max(1, data.length);
  const bar = Math.min(MAX_BAR, (band * 0.7 - GAP * (series.length - 1)) / series.length);
  const groupWidth = bar * series.length + GAP * (series.length - 1);
  const y = (value: number) => MARGIN.top + plotHeight - (value / top) * plotHeight;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = data.length - 1;
    const next =
      event.key === "ArrowRight"
        ? Math.min(last, (active ?? -1) + 1)
        : event.key === "ArrowLeft"
          ? Math.max(0, (active ?? last + 1) - 1)
          : event.key === "Escape"
            ? null
            : undefined;
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
  }

  const activeRow = active === null ? undefined : data[active];
  const tooltipX = active === null ? 0 : left + band * active + band / 2;

  return (
    <figure data-slot="bar-chart" className={cn("flex flex-col gap-3", className)}>
      {series.length > 1 ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
          {series.map((entry, s) => (
            <li
              key={entry.key}
              className="flex items-center gap-1.5 text-caption-1-regular text-muted-foreground"
            >
              <span
                aria-hidden
                className="size-2.5 rounded-sm"
                style={{ background: `var(--chart-${s + 1})` }}
              />
              {entry.label}
            </li>
          ))}
        </ul>
      ) : null}

      {/* A composite widget with its own keyboard model: a focusable group,
          announced as a chart, whose arrow keys walk the data. The linter does
          not know that pattern. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={ref}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        role="group"
        aria-roledescription="chart"
        aria-label={`${label}. Use the arrow keys to read each category.`}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        className="relative rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
        style={{ height }}
      >
        {width > 0 ? (
          <svg
            width={width}
            height={height}
            aria-hidden
            className="block overflow-visible"
            onPointerLeave={() => setActive(null)}
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={left}
                  x2={left + plotWidth}
                  y1={y(tick)}
                  y2={y(tick)}
                  className="stroke-border"
                  strokeWidth={1}
                />
                <text
                  x={left - 8}
                  y={y(tick)}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-muted-foreground text-caption-2-regular tabular-nums"
                >
                  {formatValue(tick)}
                </text>
              </g>
            ))}

            {data.map((row, i) => {
              const start = left + band * i + (band - groupWidth) / 2;
              const dimmed = active !== null && active !== i;
              return (
                <g
                  key={i}
                  className="transition-opacity duration-fast"
                  opacity={dimmed ? 0.45 : 1}
                  onPointerEnter={() => setActive(i)}
                >
                  {/* The hit target is the whole band, not the painted column. */}
                  <rect
                    x={left + band * i}
                    y={MARGIN.top}
                    width={band}
                    height={plotHeight}
                    fill="transparent"
                  />
                  {series.map((entry, s) => {
                    const value = Number(row[entry.key]) || 0;
                    return (
                      <path
                        key={entry.key}
                        d={column(start + s * (bar + GAP), y(value), bar, y(0) - y(value))}
                        fill={`var(--chart-${s + 1})`}
                        // Columns grow from the baseline on first paint.
                        // `fill-box` makes the origin the column's own bottom
                        // edge rather than the SVG's.
                        className="origin-bottom animate-[grow-y_var(--duration-data)_var(--ease-standard)_both] [transform-box:fill-box]"
                      />
                    );
                  })}
                  <text
                    x={left + band * i + band / 2}
                    y={height - 8}
                    textAnchor="middle"
                    className={cn(
                      "text-caption-2-regular",
                      active === i ? "fill-foreground" : "fill-muted-foreground",
                    )}
                  >
                    {String(row[index] ?? "")}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : null}

        {activeRow ? (
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 z-10 min-w-32 rounded-xl floating px-3 py-2.5"
            style={{
              left: tooltipX,
              transform: `translateX(${tooltipX > width / 2 ? "calc(-100% - 12px)" : "12px"})`,
            }}
          >
            <p className="text-caption-1-medium text-muted-foreground">
              {String(activeRow[index] ?? "")}
            </p>
            <ul className="mt-1.5 flex flex-col gap-1">
              {series.map((entry, s) => (
                <li key={entry.key} className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="h-0.5 w-2.5 rounded-full"
                    style={{ background: `var(--chart-${s + 1})` }}
                  />
                  <span className="text-body-2-semibold tabular-nums">
                    {formatValue(Number(activeRow[entry.key]) || 0)}
                  </span>
                  <span className="text-caption-1-regular text-muted-foreground">
                    {entry.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <p aria-live="polite" className="sr-only">
          {activeRow
            ? `${String(activeRow[index])}: ${series
                .map((entry) => `${entry.label} ${formatValue(Number(activeRow[entry.key]) || 0)}`)
                .join(", ")}`
            : ""}
        </p>
      </div>

      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">{index}</th>
            {series.map((entry) => (
              <th key={entry.key} scope="col">
                {entry.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <th scope="row">{String(row[index] ?? "")}</th>
              {series.map((entry) => (
                <td key={entry.key}>{formatValue(Number(row[entry.key]) || 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** A column with a 4px rounded top and a square foot on the baseline. */
function column(x: number, top: number, width: number, height: number) {
  if (height <= 0) return "";
  const r = Math.min(4, width / 2, height);
  const bottom = top + height;
  return `M${x},${bottom}V${top + r}Q${x},${top} ${x + r},${top}H${x + width - r}Q${x + width},${top} ${x + width},${top + r}V${bottom}Z`;
}

function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

function niceTicks(max: number, count: number): number[] {
  const rough = max / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * magnitude >= rough) ?? 10) * magnitude;
  const ticks: number[] = [];
  for (let tick = 0; tick <= max + step * 0.999; tick += step) {
    ticks.push(Number(tick.toFixed(10)));
    if (tick >= max) break;
  }
  return ticks;
}
