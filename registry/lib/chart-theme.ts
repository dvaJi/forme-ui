import type {
  ChartAxisPresentationOptions,
  ChartGuideLineStyle,
  ChartValue,
} from "@tanstack/charts";
import { motion } from "@tanstack/charts/motion";
import { tooltip } from "@tanstack/charts/tooltip";
import type { CSSProperties } from "react";

/**
 * TanStack Charts reads its colours from `--ts-chart-*` custom properties and
 * paints everything else in `currentColor`. Pointing those properties at Forme's
 * tokens is the whole theme: the charts follow light and dark, and a re-theme
 * of `--chart-1…8` reaches them without touching a chart definition.
 *
 * Set on the chart host with `style`, alongside `text-muted-foreground`, so
 * axes and grid lines take the muted ink rather than the body text.
 */
export const chartTheme = {
  "--ts-chart-1": "var(--chart-1)",
  "--ts-chart-2": "var(--chart-2)",
  "--ts-chart-3": "var(--chart-3)",
  "--ts-chart-4": "var(--chart-4)",
  "--ts-chart-5": "var(--chart-5)",
  "--ts-chart-6": "var(--chart-6)",
  // The ring and marker drawn on the focused point sit on the card.
  "--ts-chart-focus-fill": "var(--card)",
  "--ts-chart-crosshair-marker-fill": "var(--card)",
  "--ts-chart-crosshair-label-halo": "var(--card)",
} as CSSProperties;

/** The categorical colours in order, for marks that need a paint rather than a scale. */
export const chartColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
] as const;

export const chartColor = (index: number): string =>
  chartColors[index % chartColors.length] ?? "var(--chart-1)";

/**
 * The quiet guide every Forme chart shares: no baseline, no tick stubs, labels
 * in the muted ink a little away from the plot. The data is the figure; the
 * axes only say where it is.
 */
export function chartAxis<TValue extends ChartValue>(
  format?: (value: TValue) => string,
  options: { count?: number; values?: readonly TValue[] } = {},
): ChartAxisPresentationOptions<TValue> {
  return {
    line: false,
    ticks: { size: 0, padding: 10, count: options.count, values: options.values, format },
    // A small gap: category names like "Contraction" sit close but stay readable.
    tickLabels: { fontSize: 12, thin: { minGap: 2 } },
  };
}

/**
 * Every nth category, evenly, so a crowded axis is labelled at a steady rhythm.
 * TanStack's own thinning keeps whichever labels fit first, which on a dense
 * axis leaves them bunched at one end and sparse at the other.
 */
export function everyNth<TValue>(values: readonly TValue[], most = 6): TValue[] {
  const step = Math.max(1, Math.ceil(values.length / most));
  return values.filter((_, position) => position % step === 0);
}

/** A dashed hairline at each value tick: enough to read a level against, never louder. */
export const chartGrid: ChartGuideLineStyle = {
  stroke: "currentColor",
  strokeOpacity: 0.22,
  strokeDasharray: "3 3",
};

/** The guide that follows focus: a dashed rule for a line, a tinted band for a bar. */
export const chartCursor = {
  rule: { stroke: "currentColor", strokeOpacity: 0.4, strokeDasharray: "3 3" },
  band: { fill: "currentColor", fillOpacity: 0.08 },
} as const;

/**
 * The entrance every Forme chart shares: bars and lines grow from their
 * baseline, radial marks from the centre, over `--duration-data`. Data updates
 * tween from what is painted, so a refresh retargets instead of restarting.
 * TanStack's own easing names stand in for `--ease-standard` (it takes a
 * keyword or a function, not a cubic-bezier).
 *
 * The renderer snaps under `prefers-reduced-motion`, and creates fresh state
 * for every chart it mounts, so one instance is shared.
 */
export const chartMotion = motion({
  transition: { type: "tween", duration: 400, easing: "ease-out" },
});

/**
 * The tooltip, kept instant. Under the motion renderer it would otherwise
 * spring after the pointer; focus feedback never trails the hand.
 */
export const chartTooltip = { use: tooltip, motion: false } as const;
