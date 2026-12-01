"use client";

import { barY, defineChart, group, lineY } from "@tanstack/charts";
import { crosshair } from "@tanstack/charts/crosshair";
import { d3Curve } from "@tanstack/charts/d3/shape";
import { RendererChart } from "@tanstack/charts/react/tooltip";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { curveMonotoneX } from "d3-shape";
import { useMemo } from "react";

import { ChartLegend, ChartTooltip } from "../chart/chart";
import {
  chartAxis,
  chartColor,
  chartCursor,
  chartGrid,
  chartMotion,
  chartTheme,
  chartTooltip,
} from "../../lib/chart-theme";
import { cn } from "../../lib/cn";

export interface ComposedChartSeries<Row> {
  key: keyof Row & string;
  label: string;
}

export interface ComposedChartProps<Row extends Record<string, unknown>> {
  data: readonly Row[];
  /** The field that labels each column: a month, a week, a release. */
  index: keyof Row & string;
  /** Drawn as columns, side by side. Colours start at `--chart-1`. */
  bars: readonly ComposedChartSeries<Row>[];
  /** Drawn as lines over the columns, coloured after the bars. */
  lines: readonly ComposedChartSeries<Row>[];
  /** Accessible name. Say what the columns and the lines each measure. */
  label: string;
  formatValue?: (value: number) => string;
  height?: number;
  className?: string;
}

interface Value {
  index: string;
  series: string;
  value: number;
}

const plain = (value: number) => value.toLocaleString("en-US");

/**
 * Columns and lines on one axis: volume against its target, signups against
 * the trend, actuals against the plan.
 *
 * The columns carry the amounts and the line the reference, so the line is
 * drawn last and never hidden. Focus takes a whole column — a tinted band
 * behind it — and the tooltip lists every column and line at that point.
 */
export function ComposedChart<Row extends Record<string, unknown>>({
  data,
  index,
  bars,
  lines,
  label,
  formatValue = plain,
  height = 260,
  className,
}: ComposedChartProps<Row>) {
  const all = useMemo(() => [...bars, ...lines], [bars, lines]);
  const names = useMemo(() => all.map((entry) => entry.label), [all]);

  const definition = useMemo(() => {
    const long = (list: readonly ComposedChartSeries<Row>[]): Value[] =>
      data.flatMap((row) =>
        list.map((entry) => ({
          index: String(row[index]),
          series: entry.label,
          value: Number(row[entry.key]) || 0,
        })),
      );
    return defineChart({
      marks: [
        crosshair({ x: { band: chartCursor.band }, y: false, motion: false }),
        barY(long(bars), {
          id: "bars",
          x: "index",
          y: "value",
          color: "series",
          layout: group({ padding: 0.12 }),
          radius: [4, 4, 0, 0],
          maxThickness: 28,
        }),
        lineY(long(lines), {
          id: "lines",
          x: "index",
          y: "value",
          color: "series",
          curve: d3Curve(curveMonotoneX),
          strokeWidth: 2,
          points: true,
        }),
      ],
      scales: {
        x: { scale: () => scaleBand<string>().padding(0.24), axis: chartAxis<string>() },
        y: {
          scale: scaleLinear,
          nice: true,
          grid: chartGrid,
          axis: chartAxis<number>(formatValue, { count: 4 }),
        },
      },
      color: { domain: names, range: names.map((_, position) => chartColor(position)) },
      focus: "group-x",
      maxFocusDistance: Number.POSITIVE_INFINITY,
      tooltip: chartTooltip,
    });
  }, [data, index, bars, lines, names, formatValue]);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <RendererChart
        renderer={chartMotion}
        definition={definition}
        height={height}
        ariaLabel={label}
        className="text-muted-foreground"
        style={chartTheme}
        renderTooltipBody={({ points }) => (
          <ChartTooltip
            title={points[0]?.datum.index}
            rows={points
              .toSorted((a, b) => names.indexOf(a.datum.series) - names.indexOf(b.datum.series))
              .map((point) => ({
                label: point.datum.series,
                value: formatValue(point.datum.value),
                color: point.color,
              }))}
          />
        )}
      />
      <ChartLegend
        items={all.map((entry, position) => ({
          label: entry.label,
          color: chartColor(position),
        }))}
      />
    </div>
  );
}
