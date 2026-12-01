"use client";

import { cell, defineChart, text } from "@tanstack/charts";
import { decorative } from "@tanstack/charts/mark/decorative";
import { RendererChart } from "@tanstack/charts/react/tooltip";
import { scaleBand } from "@tanstack/charts/scales/band";
import { useMemo } from "react";

import { ChartTooltip } from "../chart/chart";
import { chartAxis, chartMotion, chartTheme, chartTooltip } from "../../lib/chart-theme";
import { cn } from "../../lib/cn";

type NumericKey<Row> = { [K in keyof Row]: Row[K] extends number ? K : never }[keyof Row] & string;

export interface HeatmapChartProps<Row extends Record<string, unknown>> {
  data: readonly Row[];
  /** The column each row falls in: an hour, a weekday, a quarter. */
  x: keyof Row & string;
  /** The row of the grid it falls in. */
  y: keyof Row & string;
  /** The quantity the cell's colour carries. */
  value: NumericKey<Row>;
  /** Accessible name. Say what the grid counts and over what. */
  label: string;
  /** Column order. Defaults to the order the values first appear in `data`. */
  columns?: readonly string[];
  /** Row order, top to bottom. Defaults to first appearance. */
  rows?: readonly string[];
  /** Print each value inside its cell. Right for a small grid, noise on a large one. */
  showValues?: boolean;
  formatValue?: (value: number) => string;
  height?: number;
  className?: string;
}

const plain = (value: number) => value.toLocaleString("en-US");

/**
 * Six steps from the sunken surface to `--chart-1`. Stepped rather than
 * continuous: a reader can match a cell to a swatch, which a smooth ramp never
 * lets them do, and six is about as many shades of one hue as an eye separates.
 */
const STEPS = [10, 26, 42, 58, 76, 100].map(
  (percent) => `color-mix(in oklab, var(--chart-1) ${percent}%, var(--muted))`,
);

/**
 * A grid of cells whose colour carries a quantity: activity by weekday and hour,
 * scores by team and quarter.
 *
 * One hue, from the sunken surface to `--chart-1`, mixed in CSS so the ramp
 * follows the theme. A single hue reads as more or less of one thing, which is
 * what a heatmap says; a rainbow would invent categories. The tooltip and arrow
 * keys come from TanStack Charts, so every cell's exact value is reachable.
 */
export function HeatmapChart<Row extends Record<string, unknown>>({
  data,
  x,
  y,
  value,
  label,
  columns,
  rows,
  showValues = false,
  formatValue = plain,
  height = 280,
  className,
}: HeatmapChartProps<Row>) {
  const valueName: string = value;
  const [low, high] = useMemo(() => {
    const values = data.map((row) => Number(row[value]));
    return [Math.min(...values), Math.max(...values)];
  }, [data, value]);

  const definition = useMemo(() => {
    // Widened for the definition: TanStack infers its types from the rows, and an
    // unresolved generic gives it nothing to infer from.
    const cells: readonly Record<string, unknown>[] = data;
    const column = (row: Record<string, unknown>) => String(row[x]);
    const line = (row: Record<string, unknown>) => String(row[y]);
    const amount = (row: Record<string, unknown>) => Number(row[value]);
    // 0 for the smallest value, 5 for the largest; a flat grid sits mid-ramp.
    const step = (row: Record<string, unknown>) =>
      high === low
        ? 2
        : Math.min(
            STEPS.length - 1,
            Math.floor(((amount(row) - low) / (high - low)) * STEPS.length),
          );
    const xDomain = columns ?? [...new Set(cells.map(column))];
    const yDomain = rows ?? [...new Set(cells.map(line))];

    return defineChart({
      marks: [
        // A cell mark takes one fill, so each step is its own mark.
        ...STEPS.map((fill, index) =>
          cell(
            cells.filter((row) => step(row) === index),
            {
              x: column,
              y: line,
              key: (row) => `${column(row)}:${line(row)}`,
              fill,
              inset: 2,
              radius: 4,
            },
          ),
        ),
        // From the fourth step a cell is dark enough to need light text.
        ...(showValues
          ? ([false, true] as const).map((dark) =>
              decorative(
                text(
                  cells.filter((row) => step(row) >= 3 === dark),
                  {
                    x: column,
                    y: line,
                    text: (row) => formatValue(amount(row)),
                    fill: dark ? "var(--primary-foreground)" : "var(--foreground)",
                    fontSize: 11,
                    fontWeight: 500,
                  },
                ),
              ),
            )
          : []),
      ],
      scales: {
        // Instances, not factories: a factory's domain is re-inferred from the
        // data, which would throw away the order the caller gave.
        x: { scale: scaleBand<string>().domain(xDomain).padding(0), axis: chartAxis<string>() },
        y: { scale: scaleBand<string>().domain(yDomain).padding(0), axis: chartAxis<string>() },
      },
      tooltip: chartTooltip,
    });
  }, [data, x, y, columns, rows, showValues, formatValue, value, low, high]);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <RendererChart
        renderer={chartMotion}
        definition={definition}
        height={height}
        ariaLabel={label}
        className="text-muted-foreground"
        style={chartTheme}
        renderTooltipBody={({ points }) => {
          const point = points[0];
          if (!point) return null;
          const datum = point.datum as Record<string, unknown>;
          return (
            <ChartTooltip
              title={`${String(datum[y])} · ${String(datum[x])}`}
              rows={[
                { label: valueName, value: formatValue(Number(datum[value])), color: point.color },
              ]}
            />
          );
        }}
      />
      <Scale low={formatValue(low)} high={formatValue(high)} />
    </div>
  );
}

/** The steps the cells are painted from, with the two ends named. */
function Scale({ low, high }: { low: string; high: string }) {
  return (
    <div className="flex items-center gap-2 self-end text-caption-1-regular text-muted-foreground tabular-nums">
      <span>{low}</span>
      <span aria-hidden className="flex gap-0.5">
        {STEPS.map((fill) => (
          <span key={fill} className="size-2.5 rounded-sm" style={{ background: fill }} />
        ))}
      </span>
      <span>{high}</span>
    </div>
  );
}
