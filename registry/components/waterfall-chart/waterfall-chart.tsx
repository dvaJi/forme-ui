"use client";

import { barY, defineChart, ruleY } from "@tanstack/charts";
import { crosshair } from "@tanstack/charts/crosshair";
import { decorative } from "@tanstack/charts/mark/decorative";
import { RendererChart } from "@tanstack/charts/react/tooltip";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { useMemo } from "react";

import { ChartLegend, ChartTooltip } from "../chart/chart";
import {
  chartAxis,
  chartCursor,
  chartGrid,
  chartMotion,
  chartTheme,
  chartTooltip,
} from "../../lib/chart-theme";
import { cn } from "../../lib/cn";

type NumericKey<Row> = { [K in keyof Row]: Row[K] extends number ? K : never }[keyof Row] & string;

export interface WaterfallChartProps<Row extends Record<string, unknown>> {
  /** The steps in order. The first is the starting amount; the rest are changes. */
  data: readonly Row[];
  /** The field that names each step. */
  index: keyof Row & string;
  /** The amount: the start for the first row, a signed change for the rest. */
  value: NumericKey<Row>;
  /** Accessible name. Say what is being bridged from and to. */
  label: string;
  /** A closing bar for the result, with this name. Omit to end on the last change. */
  total?: string;
  formatValue?: (value: number) => string;
  height?: number;
  className?: string;
}

type Kind = "total" | "increase" | "decrease";

interface Step {
  name: string;
  change: number;
  start: number;
  end: number;
  kind: Kind;
}

// Totals in the accent; changes in the two hues the eye reads as gain and loss.
const PAINT: Record<Kind, string> = {
  total: "var(--chart-1)",
  increase: "var(--chart-2)",
  decrease: "var(--chart-5)",
};
const KINDS: readonly Kind[] = ["total", "increase", "decrease"];
const NAMES: Record<Kind, string> = { total: "Total", increase: "Increase", decrease: "Decrease" };

const plain = (value: number) => value.toLocaleString("en-US");

/**
 * How a starting amount becomes a final one, step by step: revenue bridged
 * through new business and churn, a budget through its line items.
 *
 * Each change floats from where the last one ended, so the bars read as one
 * walk rather than separate amounts. The running total is computed here, from
 * the data in order, so a reader never has to trust the chart to have done it.
 */
export function WaterfallChart<Row extends Record<string, unknown>>({
  data,
  index,
  value,
  label,
  total,
  formatValue = plain,
  height = 280,
  className,
}: WaterfallChartProps<Row>) {
  const steps = useMemo<Step[]>(() => {
    // Each bar starts where the last one ended, so the running total is carried
    // through the walk rather than accumulated outside it.
    const walk = data.reduce<{ steps: Step[]; running: number }>(
      (accumulator, row, position) => {
        const amount = Number(row[value]) || 0;
        const name = String(row[index]);

        if (position === 0) {
          return {
            running: amount,
            steps: [{ name, change: amount, start: 0, end: amount, kind: "total" }],
          };
        }

        const start = accumulator.running;
        const running = start + amount;
        return {
          running,
          steps: [
            ...accumulator.steps,
            {
              name,
              change: amount,
              start,
              end: running,
              kind: amount < 0 ? "decrease" : "increase",
            },
          ],
        };
      },
      { steps: [], running: 0 },
    );

    return total
      ? [
          ...walk.steps,
          { name: total, change: walk.running, start: 0, end: walk.running, kind: "total" },
        ]
      : walk.steps;
  }, [data, index, value, total]);

  const definition = useMemo(() => {
    return defineChart({
      marks: [
        crosshair({ x: { band: chartCursor.band }, y: false, motion: false }),
        ...KINDS.map((kind) =>
          barY(
            steps.filter((step) => step.kind === kind),
            {
              id: kind,
              x: "name",
              y1: "start",
              y2: "end",
              key: "name",
              fill: PAINT[kind],
              radius: 4,
              maxThickness: 40,
            },
          ),
        ),
        decorative(ruleY([0], { stroke: "currentColor", strokeOpacity: 0.3 })),
      ],
      scales: {
        x: {
          scale: scaleBand<string>()
            .domain(steps.map((step) => step.name))
            .padding(0.22),
          axis: chartAxis<string>(),
        },
        y: {
          scale: scaleLinear,
          nice: true,
          grid: chartGrid,
          axis: chartAxis<number>(formatValue, { count: 4 }),
        },
      },
      tooltip: chartTooltip,
    });
  }, [steps, formatValue]);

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
          const step = points[0]?.datum;
          if (!step) return null;
          return (
            <ChartTooltip
              title={step.name}
              rows={
                step.kind === "total"
                  ? [{ label: "Total", value: formatValue(step.end), color: PAINT.total }]
                  : [
                      {
                        label: "Change",
                        value: `${step.change > 0 ? "+" : ""}${formatValue(step.change)}`,
                        color: PAINT[step.kind],
                      },
                      {
                        label: "Running total",
                        value: formatValue(step.end),
                        color: "transparent",
                      },
                    ]
              }
            />
          );
        }}
      />
      <ChartLegend items={KINDS.map((kind) => ({ label: NAMES[kind], color: PAINT[kind] }))} />
    </div>
  );
}
