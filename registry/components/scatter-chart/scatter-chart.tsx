"use client";

import { defineChart, dot } from "@tanstack/charts";
import { decorative } from "@tanstack/charts/mark/decorative";
import { RendererChart } from "@tanstack/charts/react/tooltip";
import { linearRegressionY } from "@tanstack/charts/regression";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { useMemo } from "react";

import { ChartLegend, ChartTooltip } from "../chart/chart";
import {
  chartAxis,
  chartColor,
  chartGrid,
  chartMotion,
  chartTheme,
  chartTooltip,
} from "../../lib/chart-theme";
import { cn } from "../../lib/cn";

type NumericKey<Row> = { [K in keyof Row]: Row[K] extends number ? K : never }[keyof Row] & string;
type TextKey<Row> = { [K in keyof Row]: Row[K] extends string ? K : never }[keyof Row] & string;

export interface ScatterChartProps<Row extends Record<string, unknown>> {
  data: readonly Row[];
  /** The measure on the horizontal axis. */
  x: NumericKey<Row>;
  /** The measure on the vertical axis. */
  y: NumericKey<Row>;
  /** A field that splits the points into groups, each its own colour and legend entry. */
  series?: TextKey<Row>;
  /** Accessible name. Say what is compared with what. */
  label: string;
  xLabel?: string;
  yLabel?: string;
  /** A dashed least-squares line through each group, with its 95% band. */
  trend?: boolean;
  formatX?: (value: number) => string;
  formatY?: (value: number) => string;
  height?: number;
  className?: string;
}

const plain = (value: number) => value.toLocaleString("en-US");

/**
 * Two measures against each other, one dot per observation.
 *
 * Built on TanStack Charts, so the hard parts are its: nearest-point focus in
 * two dimensions, arrow keys that walk the points, a tooltip that names both
 * values. Forme supplies the look — a dashed hairline grid, no axis rules,
 * translucent dots so a dense cluster reads as dense.
 */
export function ScatterChart<Row extends Record<string, unknown>>({
  data,
  x,
  y,
  series,
  label,
  xLabel,
  yLabel,
  trend = false,
  formatX = plain,
  formatY = plain,
  height = 280,
  className,
}: ScatterChartProps<Row>) {
  // Colour follows the group's first appearance, so filtering never repaints one.
  const groups = useMemo(
    () => (series ? [...new Set(data.map((row) => String(row[series])))] : []),
    [data, series],
  );
  const xName: string = xLabel ?? x;
  const yName: string = yLabel ?? y;

  const definition = useMemo(() => {
    // Widened for the definition: TanStack infers its types from the rows, and an
    // unresolved generic gives it nothing to infer from.
    const rows: readonly Record<string, unknown>[] = data;
    const value = (key: string) => (row: Record<string, unknown>) => Number(row[key]);
    const group = series ? (row: Record<string, unknown>) => String(row[series]) : undefined;

    return defineChart({
      marks: [
        // The regression mark takes one paint, so each group gets its own fit.
        ...(trend
          ? (group ? groups : [null]).map((name, position) =>
              decorative(
                linearRegressionY(group ? rows.filter((row) => group(row) === name) : rows, {
                  id: `trend-${position}`,
                  x: value(x),
                  y: value(y),
                  stroke: chartColor(position),
                  strokeOpacity: 0.9,
                  strokeWidth: 1.5,
                  strokeDasharray: "4 4",
                  fillOpacity: 0.08,
                }),
              ),
            )
          : []),
        dot(rows, {
          id: "dots",
          x: value(x),
          y: value(y),
          color: group,
          fill: group ? undefined : chartColor(0),
          r: 5,
          fillOpacity: 0.75,
          stroke: "var(--card)",
          strokeWidth: 1.5,
        }),
      ],
      scales: {
        x: {
          scale: scaleLinear,
          nice: true,
          grid: chartGrid,
          axis: { ...chartAxis<number>(formatX), label: xLabel },
        },
        y: {
          scale: scaleLinear,
          nice: true,
          grid: chartGrid,
          axis: { ...chartAxis<number>(formatY, { count: 4 }), label: yLabel },
        },
      },
      color: group
        ? { domain: groups, range: groups.map((_, position) => chartColor(position)) }
        : undefined,
      tooltip: chartTooltip,
    });
  }, [data, x, y, series, groups, trend, xLabel, yLabel, formatX, formatY]);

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
              title={series ? String(datum[series]) : undefined}
              rows={[
                { label: xName, value: formatX(Number(point.xValue)), color: point.color },
                { label: yName, value: formatY(Number(point.yValue)), color: point.color },
              ]}
            />
          );
        }}
      />
      {groups.length > 1 ? (
        <ChartLegend
          items={groups.map((group, position) => ({ label: group, color: chartColor(position) }))}
        />
      ) : null}
    </div>
  );
}
