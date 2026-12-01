"use client";

import { areaY, defineChart, lineY } from "@tanstack/charts";
import { crosshair } from "@tanstack/charts/crosshair";
import { d3Curve } from "@tanstack/charts/d3/shape";
import { decorative } from "@tanstack/charts/mark/decorative";
import { RendererChart } from "@tanstack/charts/react/tooltip";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { scalePoint } from "@tanstack/charts/scales/point";
import { curveLinear, curveMonotoneX, curveStep } from "d3-shape";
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
  everyNth,
} from "../../lib/chart-theme";
import { cn } from "../../lib/cn";

export interface LineChartSeries<Row> {
  key: keyof Row & string;
  label: string;
}

export interface LineChartProps<Row extends Record<string, unknown>> {
  data: readonly Row[];
  /** The field along the x axis: a month, a date, a release. */
  index: keyof Row & string;
  /** Up to eight. Colours are assigned from `--chart-1` onward, in this order. */
  series: readonly LineChartSeries<Row>[];
  /** Accessible name. Say what is measured and over what period. */
  label: string;
  /** `area` fills each line down to zero with a fading gradient. */
  variant?: "line" | "area";
  /** `stacked` piles the areas so the top edge is the total. Area variant only. */
  stacked?: boolean;
  curve?: "monotone" | "linear" | "step";
  /** A dot on every point, not only the focused one. */
  dots?: boolean;
  formatValue?: (value: number) => string;
  height?: number;
  className?: string;
}

interface Point {
  index: string;
  series: string;
  value: number;
  /** Where the series' band starts and ends: 0 and value, or the running stack. */
  base: number;
  top: number;
}

const CURVES = { monotone: curveMonotoneX, linear: curveLinear, step: curveStep } as const;
const plain = (value: number) => value.toLocaleString("en-US");

/**
 * One or more series over an ordered axis, as lines or as areas that fade to
 * their baseline.
 *
 * The behaviour is TanStack Charts': focus snaps to the nearest x from anywhere
 * in the plot, the arrow keys walk it, and the tooltip lists every series there.
 * The look is Forme's: dashed hairline grid, no axis rules, a dashed cursor,
 * and each area a gradient of its own line colour.
 */
export function LineChart<Row extends Record<string, unknown>>({
  data,
  index,
  series,
  label,
  variant = "line",
  stacked = false,
  curve = "monotone",
  dots = false,
  formatValue = plain,
  height = 260,
  className,
}: LineChartProps<Row>) {
  const definition = useMemo(() => {
    const names = series.map((entry) => entry.label);
    const area = variant === "area";
    const pile = area && stacked;
    // Long form: one row per x and series. A stack is summed here rather than by
    // the mark, so the lines can follow the same tops the areas fill to.
    const points: Point[] = data.flatMap((row) => {
      let running = 0;
      return series.map((entry) => {
        const value = Number(row[entry.key]) || 0;
        const base = pile ? running : 0;
        running += value;
        return { index: String(row[index]), series: entry.label, value, base, top: base + value };
      });
    });
    const shape = d3Curve(CURVES[curve]);

    return defineChart({
      marks: [
        // One area per series: each takes its own gradient, which is a fixed paint.
        // Decorative, so focus and the tooltip belong to the lines alone.
        ...(area
          ? names.map((name, position) =>
              decorative(
                areaY(
                  points.filter((point) => point.series === name),
                  {
                    id: `area-${position}`,
                    x: "index",
                    y1: "base",
                    y2: "top",
                    fill: `url(#fill-${position})`,
                    fillOpacity: 1,
                    curve: shape,
                  },
                ),
              ),
            )
          : []),
        lineY(points, {
          id: "lines",
          x: "index",
          y: "top",
          color: "series",
          curve: shape,
          strokeWidth: 2,
          points: dots,
        }),
        crosshair({ x: chartCursor.rule, y: false, motion: false }),
      ],
      scales: {
        x: {
          scale: () => scalePoint<string>().padding(0.02),
          axis: chartAxis<string>(undefined, {
            values: everyNth(data.map((row) => String(row[index]))),
          }),
        },
        y: {
          scale: scaleLinear,
          nice: true,
          grid: chartGrid,
          axis: chartAxis<number>(formatValue, { count: 4 }),
        },
      },
      color: { domain: names, range: names.map((_, position) => chartColor(position)) },
      gradients: names.map((_, position) => ({
        id: `fill-${position}`,
        x1: 0,
        y1: 0,
        x2: 0,
        y2: 1,
        stops: [
          { offset: 0, color: chartColor(position), opacity: 0.4 },
          { offset: 1, color: chartColor(position), opacity: 0.02 },
        ],
      })),
      focus: "group-x",
      maxFocusDistance: Number.POSITIVE_INFINITY,
      tooltip: chartTooltip,
    });
  }, [data, index, series, variant, stacked, curve, dots, formatValue]);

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
          return (
            <ChartTooltip
              title={points[0]?.datum.index}
              indicator="line"
              rows={points.map((point) => ({
                label: point.datum.series,
                value: formatValue(point.datum.value),
                color: point.color,
              }))}
            />
          );
        }}
      />
      {series.length > 1 ? (
        <ChartLegend
          indicator={variant === "line" ? "line" : "dot"}
          items={series.map((entry, position) => ({
            label: entry.label,
            color: chartColor(position),
          }))}
        />
      ) : null}
    </div>
  );
}
