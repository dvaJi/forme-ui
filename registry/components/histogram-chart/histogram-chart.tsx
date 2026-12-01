"use client";

import { defineChart, rect, ruleX, text } from "@tanstack/charts";
import { decorative } from "@tanstack/charts/mark/decorative";
import { RendererChart } from "@tanstack/charts/react/tooltip";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { useMemo } from "react";

import { ChartTooltip } from "../chart/chart";
import { chartAxis, chartGrid, chartMotion, chartTheme, chartTooltip } from "../../lib/chart-theme";
import { cn } from "../../lib/cn";

export interface HistogramMarker {
  value: number;
  label: string;
}

export interface HistogramChartProps {
  /** The observations: response times, order values, session lengths. */
  values: readonly number[];
  /** Accessible name. Say what was measured and how many times. */
  label: string;
  /** Roughly how many bars. The width is rounded to a readable step, so this is a target. */
  bins?: number;
  /** Dashed reference lines: a median, a p95, a budget. */
  markers?: readonly HistogramMarker[];
  formatValue?: (value: number) => string;
  /** The name of what is counted, for the tooltip. */
  unit?: string;
  height?: number;
  className?: string;
}

interface Bin {
  x1: number;
  x2: number;
  count: number;
}

const plain = (value: number) => value.toLocaleString("en-US");

/**
 * A bin width of 1, 2, 2.5 or 5 times a power of ten, so the edges land on round
 * numbers: whichever is nearest the width asked for, so the bin count stays close.
 */
function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(raw));
  const candidates = [1, 2, 2.5, 5, 10].map((factor) => factor * power);
  return candidates.reduce((best, step) =>
    Math.abs(Math.log(step / raw)) < Math.abs(Math.log(best / raw)) ? step : best,
  );
}

function binValues(values: readonly number[], target: number): Bin[] {
  const finite = values.filter(Number.isFinite);
  if (finite.length === 0) return [];
  const low = Math.min(...finite);
  const high = Math.max(...finite);
  const step = niceStep((high - low || 1) / Math.max(1, target));
  const start = Math.floor(low / step) * step;
  const count = Math.max(1, Math.ceil((high - start) / step + 1e-9));
  const bins: Bin[] = Array.from({ length: count }, (_, position) => ({
    x1: start + position * step,
    x2: start + (position + 1) * step,
    count: 0,
  }));
  for (const value of finite) {
    // The top edge belongs to the last bin, so the maximum is always counted.
    const position = Math.min(count - 1, Math.floor((value - start) / step));
    bins[position]!.count += 1;
  }
  return bins;
}

/**
 * How a set of measurements is distributed: where most of them fall, how
 * long the tail is, whether there are two humps instead of one.
 *
 * The bins are computed here with round edges, because a bar labelled
 * "120–140 ms" can be talked about and one labelled "118.7–137.2" cannot.
 * Markers draw the numbers people quote about a distribution right on it.
 */
export function HistogramChart({
  values,
  label,
  bins = 12,
  markers = [],
  formatValue = plain,
  unit = "count",
  height = 260,
  className,
}: HistogramChartProps) {
  const definition = useMemo(() => {
    const groups = binValues(values, bins);
    const top = Math.max(1, ...groups.map((bin) => bin.count));

    return defineChart({
      marks: [
        rect(groups, {
          x1: "x1",
          x2: "x2",
          y1: () => 0,
          y2: "count",
          key: (bin) => String(bin.x1),
          fill: "var(--chart-1)",
          inset: 1,
          radius: [3, 3, 0, 0],
        }),
        decorative(
          ruleX(markers, {
            x: "value",
            stroke: "var(--foreground)",
            strokeOpacity: 0.6,
            strokeDasharray: "4 3",
          }),
        ),
        decorative(
          text(markers, {
            x: "value",
            y: () => top,
            text: "label",
            fill: "var(--foreground)",
            fontSize: 11,
            fontWeight: 500,
            dx: 4,
            anchor: "start",
          }),
        ),
      ],
      scales: {
        x: { scale: scaleLinear, axis: chartAxis<number>(formatValue) },
        y: {
          scale: scaleLinear,
          nice: true,
          grid: chartGrid,
          axis: chartAxis<number>(plain, { count: 4 }),
        },
      },
      tooltip: chartTooltip,
    });
  }, [values, bins, markers, formatValue]);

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
          const datum = point.datum;
          return (
            <ChartTooltip
              title={`${formatValue(datum.x1)} – ${formatValue(datum.x2)}`}
              rows={[{ label: unit, value: plain(datum.count), color: "var(--chart-1)" }]}
            />
          );
        }}
      />
    </div>
  );
}
