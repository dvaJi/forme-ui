"use client";

import { defineChart } from "@tanstack/charts";
import {
  angleGrid,
  focusGroupAngle,
  polar,
  radialArea,
  radialDot,
  radialGrid,
} from "@tanstack/charts/polar";
import { RendererChart } from "@tanstack/charts/react/tooltip";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { scalePoint } from "@tanstack/charts/scales/point";
import { curveLinearClosed } from "d3-shape";
import { useMemo } from "react";

import { ChartLegend, ChartTooltip } from "../chart/chart";
import { chartColor, chartMotion, chartTheme, chartTooltip } from "../../lib/chart-theme";
import { cn } from "../../lib/cn";

export interface RadarAxis<Row> {
  key: keyof Row & string;
  label: string;
}

export interface RadarChartProps<Row extends Record<string, unknown>> {
  /** One row per profile: a plan, a model, a player. */
  data: readonly Row[];
  /** The field that names each profile. */
  index: keyof Row & string;
  /** The spokes, clockwise from the top. Three to eight read well. */
  axes: readonly RadarAxis<Row>[];
  /** Accessible name. Say what the profiles are and what is measured. */
  label: string;
  /** The value at the rim. Defaults to the largest value in the data. */
  max?: number;
  formatValue?: (value: number) => string;
  height?: number;
  className?: string;
}

interface Spoke {
  profile: string;
  axis: string;
  value: number;
}

const plain = (value: number) => value.toLocaleString("en-US");

/**
 * Several measures on one shape, for comparing a few profiles at a glance.
 *
 * Every spoke shares one scale from zero, so a longer spoke always means more —
 * a radar whose axes are scaled separately draws shapes that mean nothing. The
 * tooltip focuses a whole spoke and lists every profile on it, the way the
 * area chart's crosshair lists every series at a date.
 */
export function RadarChart<Row extends Record<string, unknown>>({
  data,
  index,
  axes,
  label,
  max,
  formatValue = plain,
  height = 320,
  className,
}: RadarChartProps<Row>) {
  const profiles = useMemo(() => data.map((row) => String(row[index])), [data, index]);
  // Long form: one row per profile and spoke, which is what a radial mark draws.
  const spokes = useMemo<Spoke[]>(
    () =>
      data.flatMap((row) =>
        axes.map((axis) => ({
          profile: String(row[index]),
          axis: axis.label,
          value: Number(row[axis.key]) || 0,
        })),
      ),
    [data, index, axes],
  );

  const definition = useMemo(() => {
    const rim = max ?? Math.max(1, ...spokes.map((spoke) => spoke.value));
    const ticks = [0.25, 0.5, 0.75, 1].map((fraction) => fraction * rim);

    return defineChart({
      marks: [
        polar({
          radiusRatio: 0.72,
          scales: {
            angle: {
              scale: scalePoint<string>().domain(axes.map((axis) => axis.label)),
              wrap: true,
            },
            radius: { scale: scaleLinear().domain([0, rim]) },
          },
          // Dashed hairlines: the grid is a reference, not part of the data.
          guides: [
            radialGrid({
              values: ticks,
              shape: "polygon",
              strokeOpacity: 0.22,
              strokeDasharray: "3 3",
            }),
            angleGrid({ labels: true, strokeOpacity: 0.22 }),
          ],
          // Areas first, so every outline and dot sits on top of every fill.
          marks: [
            ...profiles.map((profile, position) =>
              radialArea(
                spokes.filter((spoke) => spoke.profile === profile),
                {
                  angle: "axis",
                  radius: "value",
                  curve: curveLinearClosed,
                  fill: chartColor(position),
                  fillOpacity: 0.2,
                  stroke: chartColor(position),
                  strokeWidth: 2,
                },
              ),
            ),
            ...profiles.map((profile, position) =>
              radialDot(
                spokes.filter((spoke) => spoke.profile === profile),
                {
                  id: `dots-${position}`,
                  angle: "axis",
                  radius: "value",
                  r: 3.5,
                  fill: chartColor(position),
                  stroke: "var(--card)",
                  strokeWidth: 1.5,
                },
              ),
            ),
          ],
        }),
      ],
      scales: { x: null, y: null },
      focus: focusGroupAngle,
      tooltip: chartTooltip,
    });
  }, [spokes, axes, profiles, max]);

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
          // Focus groups within one profile's mark, so the rows for every profile
          // on the focused spoke come from the data rather than the focus.
          const axis = points[0]?.datum.axis;
          const onSpoke = spokes.filter((spoke) => spoke.axis === axis);
          return (
            <ChartTooltip
              title={axis}
              rows={onSpoke.map((spoke) => ({
                label: spoke.profile,
                value: formatValue(spoke.value),
                color: chartColor(profiles.indexOf(spoke.profile)),
              }))}
            />
          );
        }}
      />
      {profiles.length > 1 ? (
        <ChartLegend
          items={profiles.map((profile, position) => ({
            label: profile,
            color: chartColor(position),
          }))}
        />
      ) : null}
    </div>
  );
}
