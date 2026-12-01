import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";
import { NumberFlow } from "../number-flow/number-flow";

export interface StatProps extends ComponentProps<"div"> {
  label: ReactNode;
  /** Already formatted. The stat does not guess your currency or your locale. */
  value: ReactNode;
  /**
   * Change against the previous period, as a fraction: `0.124` is +12.4%. Its sign
   * picks the colour, unless `invertDelta` says that down is good (churn, latency).
   */
  delta?: number;
  invertDelta?: boolean;
  /** Short context for the delta, such as "vs last week". */
  deltaLabel?: ReactNode;
  /** A series for the sparkline. Two points or more, any range. */
  trend?: readonly number[];
}

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

/**
 * A metric: the number, its change, and the shape of how it got there.
 *
 * The sparkline is a plain SVG path computed on the server, so a dashboard of
 * twelve of these ships no chart library. The value is the one client island:
 * a string rolls its digits through `NumberFlow` when it changes. The path is
 * decorative — the number and the delta carry the information, and the path is
 * hidden from assistive technology rather than described point by point.
 */
export function Stat({
  label,
  value,
  delta,
  invertDelta = false,
  deltaLabel,
  trend,
  className,
  ...props
}: StatProps) {
  const good = delta === undefined || delta === 0 ? null : delta > 0 !== invertDelta;

  return (
    <div
      data-slot="stat"
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-border bg-card lit edge p-5 text-card-foreground",
        className,
      )}
      {...props}
    >
      <p className="text-caption-1-medium text-muted-foreground">{label}</p>
      <div className="flex items-end justify-between gap-4">
        <div className="grid gap-1.5">
          <p className="text-[1.75rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">
            {/* A formatted string rolls its digits when a live dashboard
                updates it; anything richer is rendered as given. */}
            {typeof value === "string" ? <NumberFlow text={value} /> : value}
          </p>
          {delta !== undefined ? (
            <p className="flex items-center gap-1.5 text-caption-1-regular whitespace-nowrap text-muted-foreground">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-caption-1-semibold tabular-nums",
                  good === null
                    ? "bg-accent text-muted-foreground"
                    : good
                      ? "bg-success-subtle text-success-strong"
                      : "bg-destructive-subtle text-destructive-strong",
                )}
              >
                <DeltaArrow up={delta > 0} hidden={delta === 0} />
                {percent.format(delta)}
              </span>
              {deltaLabel}
            </p>
          ) : null}
        </div>
        {trend && trend.length > 1 ? (
          <Sparkline
            points={trend}
            className={cn(
              "h-10 w-24 shrink-0",
              good === false ? "text-destructive" : good ? "text-success" : "text-brand",
            )}
          />
        ) : null}
      </div>
    </div>
  );
}

function DeltaArrow({ up, hidden }: { up: boolean; hidden: boolean }) {
  if (hidden) return null;
  return (
    <svg viewBox="0 0 12 12" aria-hidden className={cn("size-3", !up && "rotate-180")}>
      <path d="M6 9.5v-7M3 5.5l3-3 3 3" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * A line with a flat tint under it, in the current text colour.
 *
 * Exported because it is useful on its own — in a table cell, beside a number.
 * The viewBox is fixed and `preserveAspectRatio="none"` lets CSS size it, while
 * `vector-effect` keeps the stroke at 1.5px however far it is stretched.
 */
export function Sparkline({
  points,
  className,
}: {
  points: readonly number[];
  className?: string;
}) {
  const width = 100;
  const height = 32;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const step = width / (points.length - 1);

  // One pixel of headroom at the top and bottom, so the stroke is never clipped.
  const coords = points.map(
    (point, index) => [index * step, height - 1 - ((point - min) / span) * (height - 2)] as const,
  );
  const line = coords.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x},${y}`).join(" ");

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={className}
    >
      <path
        d={`${line} L${width},${height} L0,${height} Z`}
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
