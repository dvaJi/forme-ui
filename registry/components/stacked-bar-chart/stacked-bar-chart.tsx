"use client";

import { barY, defineChart, stack } from "@tanstack/charts";
import type { RectCornerRadii } from "@tanstack/charts";
import { crosshair } from "@tanstack/charts/crosshair";
import { RendererChart } from "@tanstack/charts/react/tooltip";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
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

export interface StackedBarSeries<Row> {
  key: keyof Row & string;
  label: string;
}

export interface StackedBarChartProps<Row extends Record<string, unknown>> {
  data: readonly Row[];
  /** The field that labels each bar: a month, a region, a release. */
  index: keyof Row & string;
  /** The layers, bottom to top. Colours follow this order from `--chart-1`. */
  series: readonly StackedBarSeries<Row>[];
  /** Accessible name. Say what is stacked and over what. */
  label: string;
  /** Each bar to 100%, so the mix compares rather than the totals. */
  percent?: boolean;
  formatValue?: (value: number) => string;
  height?: number;
  className?: string;
}

interface Layer {
  index: string;
  series: string;
  position: number;
  value: number;
  total: number;
}

const plain = (value: number) => value.toLocaleString("en-US");
const share = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 });
const RADIUS = 5;

/**
 * Bars split into the parts that make them up: revenue by plan, tickets by
 * priority, spend by team.
 *
 * The total sits on top of the bar, so it compares at a glance; the parts take
 * their order from `series` and keep it in every bar, so a layer never jumps
 * place between columns. Only the stack's outer ends are rounded — a rounded
 * seam between two layers would read as a gap. Focus takes a whole bar and
 * the tooltip lists every layer with the total beneath.
 */
export function StackedBarChart<Row extends Record<string, unknown>>({
  data,
  index,
  series,
  label,
  percent = false,
  formatValue = plain,
  height = 280,
  className,
}: StackedBarChartProps<Row>) {
  const definition = useMemo(() => {
    const names = series.map((entry) => entry.label);
    const last = series.length - 1;
    // Long form: one row per bar and layer, which is what a stacked mark draws.
    const layers: Layer[] = data.flatMap((row) => {
      const total = series.reduce((sum, entry) => sum + (Number(row[entry.key]) || 0), 0);
      return series.map((entry, position) => ({
        index: String(row[index]),
        series: entry.label,
        position,
        value: Number(row[entry.key]) || 0,
        total,
      }));
    });
    // Corners run top-left, top-right, bottom-right, bottom-left.
    const corners = (layer: Layer): RectCornerRadii => [
      layer.position === last ? RADIUS : 0,
      layer.position === last ? RADIUS : 0,
      layer.position === 0 ? RADIUS : 0,
      layer.position === 0 ? RADIUS : 0,
    ];

    return defineChart({
      marks: [
        crosshair({ x: { band: chartCursor.band }, y: false, motion: false }),
        barY(layers, {
          x: "index",
          y: "value",
          color: "series",
          layout: stack({ order: names, offset: percent ? "normalize" : "diverging" }),
          radius: corners,
          maxThickness: 44,
        }),
      ],
      scales: {
        x: { scale: () => scaleBand<string>().padding(0.3), axis: chartAxis<string>() },
        y: {
          scale: scaleLinear,
          nice: !percent,
          grid: chartGrid,
          axis: chartAxis<number>((value) => (percent ? share.format(value) : formatValue(value)), {
            count: 4,
          }),
        },
      },
      color: { domain: names, range: names.map((_, position) => chartColor(position)) },
      focus: "group-x",
      maxFocusDistance: Number.POSITIVE_INFINITY,
      tooltip: chartTooltip,
    });
  }, [data, index, series, percent, formatValue]);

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
          const first = points[0]?.datum;
          if (!first) return null;
          // Listed top layer first, the way the bar reads from the top down.
          const ordered = points.toSorted((a, b) => b.datum.position - a.datum.position);
          return (
            <ChartTooltip
              title={first.index}
              rows={[
                ...ordered.map((point) => ({
                  label: point.datum.series,
                  value: percent
                    ? share.format(point.datum.value / (point.datum.total || 1))
                    : formatValue(point.datum.value),
                  color: point.color,
                })),
                { label: "Total", value: formatValue(first.total), color: "transparent" },
              ]}
            />
          );
        }}
      />
      <ChartLegend
        items={series.map((entry, position) => ({
          label: entry.label,
          color: chartColor(position),
        }))}
      />
    </div>
  );
}
