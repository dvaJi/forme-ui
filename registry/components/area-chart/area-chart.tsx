"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

import { cn } from "../../lib/cn";

export interface ChartSeries<Row> {
  key: keyof Row & string;
  label: string;
}

export interface AreaChartProps<Row> {
  data: readonly Row[];
  /** The field that labels the x axis: a date, a month, a version. */
  index: keyof Row & string;
  /** Up to eight. Colours are assigned from `--chart-1` onward, in this order. */
  series: readonly ChartSeries<Row>[];
  /** Accessible name, and the caption of the table view. */
  label: string;
  /** `area` puts a 10% wash under each line; `line` is the line alone. */
  variant?: "area" | "line";
  height?: number;
  formatValue?: (value: number) => string;
  className?: string;
}

const MARGIN = { top: 12, right: 12, bottom: 28 };

/**
 * A line or area chart in plain SVG, sized to its container.
 *
 * The details are the ones a chart is judged on:
 * - A crosshair snaps to the nearest x, and one tooltip lists every series there,
 *   so nobody has to aim at a two-pixel line.
 * - The chart is focusable and the arrow keys walk the same crosshair, so the
 *   tooltip is reachable without a pointer.
 * - A visually hidden table carries every value, so a screen reader gets the data
 *   rather than a description of a picture.
 * - Colour follows the series, never its position in a filtered list, and the
 *   legend is there whenever there is more than one.
 */
export function AreaChart<Row extends Record<string, unknown>>({
  data,
  index,
  series,
  label,
  variant = "area",
  height = 240,
  formatValue = (value) => value.toLocaleString("en-US"),
  className,
}: AreaChartProps<Row>) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const width = useWidth(ref);
  const [active, setActive] = useState<number | null>(null);

  const values = data.flatMap((row) => series.map((entry) => Number(row[entry.key]) || 0));
  const ticks = niceTicks(0, Math.max(1, ...values), 4);
  const top = ticks[ticks.length - 1] ?? 1;

  // The left margin fits the widest tick label rather than guessing a constant.
  const left = Math.max(...ticks.map((tick) => formatValue(tick).length)) * 6.5 + 12;
  const plotWidth = Math.max(0, width - left - MARGIN.right);
  const plotHeight = height - MARGIN.top - MARGIN.bottom;
  const x = (i: number) =>
    left + (data.length < 2 ? plotWidth / 2 : (i / (data.length - 1)) * plotWidth);
  const y = (value: number) => MARGIN.top + plotHeight - (value / top) * plotHeight;

  // Label at most ~six x positions, evenly, always including the last.
  const step = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(plotWidth / 90))));
  const xLabels = data.map((_, i) => i).filter((i) => i % step === 0 || i === data.length - 1);

  function nearest(event: PointerEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - bounds.left - left;
    const ratio = Math.min(1, Math.max(0, px / (plotWidth || 1)));
    setActive(Math.round(ratio * (data.length - 1)));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = data.length - 1;
    const next =
      event.key === "ArrowRight"
        ? Math.min(last, (active ?? -1) + 1)
        : event.key === "ArrowLeft"
          ? Math.max(0, (active ?? last + 1) - 1)
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : event.key === "Escape"
                ? null
                : undefined;
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
  }

  const activeRow = active === null ? undefined : data[active];

  return (
    <figure data-slot="area-chart" className={cn("flex flex-col gap-3", className)}>
      {series.length > 1 ? <Legend series={series} variant={variant} /> : null}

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
        aria-label={`${label}. Use the arrow keys to read each point.`}
        aria-describedby={`${id}-readout`}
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
            className="block touch-pan-y overflow-visible"
            onPointerMove={nearest}
            onPointerDown={nearest}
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

            {xLabels.map((i) => (
              <text
                key={i}
                x={x(i)}
                y={height - 8}
                textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}
                className="fill-muted-foreground text-caption-2-regular"
              >
                {String(data[i]?.[index] ?? "")}
              </text>
            ))}

            {series.map((entry, s) => {
              const points = data.map((row, i) => [x(i), y(Number(row[entry.key]) || 0)] as const);
              const line = points.map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join("");
              const color = `var(--chart-${s + 1})`;
              return (
                <g key={entry.key}>
                  {variant === "area" ? (
                    <path
                      d={`${line}L${x(data.length - 1)},${y(0)}L${x(0)},${y(0)}Z`}
                      fill={color}
                      fillOpacity={0.1}
                      className="animate-[fade-in_var(--duration-data)_var(--ease-standard)_both]"
                    />
                  ) : null}
                  <path
                    d={line}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    // The line draws itself on first paint, the area fading in
                    // under it. Keyframes, so a data update repaints in place
                    // rather than replaying the entrance.
                    pathLength={1}
                    strokeDasharray={1}
                    className="animate-[draw_var(--duration-data)_var(--ease-standard)_both]"
                  />
                </g>
              );
            })}

            {active !== null && activeRow ? (
              <g>
                <line
                  x1={x(active)}
                  x2={x(active)}
                  y1={MARGIN.top}
                  y2={MARGIN.top + plotHeight}
                  className="stroke-control-border-active"
                  strokeWidth={1}
                />
                {series.map((entry, s) => (
                  <circle
                    key={entry.key}
                    cx={x(active)}
                    cy={y(Number(activeRow[entry.key]) || 0)}
                    r={4}
                    fill={`var(--chart-${s + 1})`}
                    className="stroke-card"
                    strokeWidth={2}
                  />
                ))}
              </g>
            ) : null}
          </svg>
        ) : null}

        {active !== null && activeRow ? (
          <Tooltip
            x={x(active)}
            flip={x(active) > width / 2}
            title={String(activeRow[index] ?? "")}
            rows={series.map((entry, s) => ({
              label: entry.label,
              value: formatValue(Number(activeRow[entry.key]) || 0),
              color: `var(--chart-${s + 1})`,
            }))}
          />
        ) : null}

        <p id={`${id}-readout`} aria-live="polite" className="sr-only">
          {activeRow
            ? `${String(activeRow[index])}: ${series
                .map((entry) => `${entry.label} ${formatValue(Number(activeRow[entry.key]) || 0)}`)
                .join(", ")}`
            : ""}
        </p>
      </div>

      <DataTableView label={label} data={data} index={index} series={series} format={formatValue} />
    </figure>
  );
}

/* --- Shared pieces. Duplicated in each chart on purpose, so every chart is one
       file you can copy and read top to bottom. ------------------------------ */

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

/** Round tick values: 0 / 1,000 / 2,000, never 0 / 1,137 / 2,274. */
function niceTicks(min: number, max: number, count: number): number[] {
  const rough = (max - min) / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * magnitude >= rough) ?? 10) * magnitude;
  const ticks: number[] = [];
  for (let tick = Math.floor(min / step) * step; tick <= max + step * 0.999; tick += step) {
    ticks.push(Number(tick.toFixed(10)));
    if (tick >= max) break;
  }
  return ticks;
}

function Legend<Row>({
  series,
  variant,
}: {
  series: readonly ChartSeries<Row>[];
  variant: "area" | "line";
}) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
      {series.map((entry, s) => (
        <li
          key={entry.key}
          className="flex items-center gap-1.5 text-caption-1-regular text-muted-foreground"
        >
          <span
            aria-hidden
            className={variant === "line" ? "h-0.5 w-3 rounded-full" : "size-2.5 rounded-sm"}
            style={{ background: `var(--chart-${s + 1})` }}
          />
          {entry.label}
        </li>
      ))}
    </ul>
  );
}

function Tooltip({
  x,
  flip,
  title,
  rows,
}: {
  x: number;
  flip: boolean;
  title: string;
  rows: { label: string; value: string; color: string }[];
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 z-10 min-w-36 rounded-xl floating px-3 py-2.5 text-popover-foreground"
      style={{ left: x, transform: `translateX(${flip ? "calc(-100% - 12px)" : "12px"})` }}
    >
      <p className="text-caption-1-medium text-muted-foreground">{title}</p>
      <ul className="mt-1.5 flex flex-col gap-1">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-2">
            <span
              aria-hidden
              className="h-0.5 w-2.5 rounded-full"
              style={{ background: row.color }}
            />
            <span className="text-body-2-semibold tabular-nums text-foreground">{row.value}</span>
            <span className="text-caption-1-regular text-muted-foreground">{row.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DataTableView<Row extends Record<string, unknown>>({
  label,
  data,
  index,
  series,
  format,
}: {
  label: string;
  data: readonly Row[];
  index: keyof Row & string;
  series: readonly ChartSeries<Row>[];
  format: (value: number) => string;
}) {
  return (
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
              <td key={entry.key}>{format(Number(row[entry.key]) || 0)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
