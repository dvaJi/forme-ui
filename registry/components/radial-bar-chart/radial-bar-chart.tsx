"use client";

import { defineChart } from "@tanstack/charts";
import { polar, radialBarAngle } from "@tanstack/charts/polar";
import { RendererChart } from "@tanstack/charts/react/tooltip";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { useMemo } from "react";

import { ChartLegend, ChartTooltip } from "../chart/chart";
import { chartColor, chartMotion, chartTheme, chartTooltip } from "../../lib/chart-theme";
import { cn } from "../../lib/cn";

type NumericKey<Row> = { [K in keyof Row]: Row[K] extends number ? K : never }[keyof Row] & string;

export interface RadialBarChartProps<Row extends Record<string, unknown>> {
  /** One row per ring, outermost first. */
  data: readonly Row[];
  /** The field that names each ring. */
  index: keyof Row & string;
  /** The quantity each ring sweeps around to. */
  value: NumericKey<Row>;
  /** Accessible name. Say what the rings are and what a full ring means. */
  label: string;
  /** The value of a full sweep. Defaults to the largest value. */
  max?: number;
  /** How far round a full ring goes: a whole turn, or three quarters. */
  sweep?: "full" | "three-quarters";
  formatValue?: (value: number) => string;
  height?: number;
  className?: string;
}

interface Ring {
  name: string;
  value: number;
  max: number;
}

const plain = (value: number) => value.toLocaleString("en-US");

/**
 * Concentric rings, each sweeping round to its value over a faint track of
 * the whole: progress toward several goals, share of a quota, usage against
 * plan limits.
 *
 * Arc length is a summary, not a measurement, so the legend prints every
 * value beside its colour and the tooltip names the ring under the pointer.
 */
export function RadialBarChart<Row extends Record<string, unknown>>({
  data,
  index,
  value,
  label,
  max,
  sweep = "three-quarters",
  formatValue = plain,
  height = 260,
  className,
}: RadialBarChartProps<Row>) {
  const rings = useMemo<Ring[]>(() => {
    const values = data.map((row) => Number(row[value]) || 0);
    const full = max ?? Math.max(1, ...values);
    return data.map((row, position) => ({
      name: String(row[index]),
      value: Math.min(values[position] ?? 0, full),
      max: full,
    }));
  }, [data, index, value, max]);

  const definition = useMemo(() => {
    const names = rings.map((ring) => ring.name);
    const full = rings[0]?.max ?? 1;

    return defineChart({
      marks: [
        polar({
          radiusRatio: 0.92,
          // Three quarters opens at the bottom, like a gauge; a full turn starts at the top.
          startAngle: sweep === "full" ? 0 : -Math.PI * 0.75,
          endAngle: sweep === "full" ? Math.PI * 2 : Math.PI * 0.75,
          scales: {
            angle: { scale: scaleLinear().domain([0, full]) },
            radius: {
              scale: scaleBand<string>().domain(names).padding(0.28),
              // The rings leave the middle open, the way a gauge does.
              range: [({ radius }) => radius, ({ radius }) => radius * 0.32],
            },
          },
          marks: [
            // The track is the whole a ring is measured against. It focuses too
            // (`decorative` is cartesian-only), and carries the same ring data.
            radialBarAngle(rings, {
              id: "track",
              radius: "name",
              angle: "max",
              key: (ring) => `track-${ring.name}`,
              fill: "currentColor",
              fillOpacity: 0.1,
              cornerRadius: "full",
            }),
            radialBarAngle(rings, {
              id: "rings",
              radius: "name",
              angle: "value",
              key: "name",
              color: "name",
              cornerRadius: "full",
            }),
          ],
        }),
      ],
      scales: { x: null, y: null },
      color: { domain: names, range: names.map((_, position) => chartColor(position)) },
      tooltip: chartTooltip,
    });
  }, [rings, sweep]);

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
          const ring = points[0]?.datum;
          if (!ring) return null;
          return (
            <ChartTooltip
              rows={[
                {
                  label: ring.name,
                  value: `${formatValue(ring.value)} / ${formatValue(ring.max)}`,
                  color: chartColor(rings.findIndex((entry) => entry.name === ring.name)),
                },
              ]}
            />
          );
        }}
      />
      <ChartLegend
        items={rings.map((ring, position) => ({
          label: `${ring.name} · ${formatValue(ring.value)}`,
          color: chartColor(position),
        }))}
      />
    </div>
  );
}
