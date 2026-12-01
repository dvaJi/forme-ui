import { cn } from "../../lib/cn";

export interface ChartTooltipRow {
  label: string;
  value: string;
  color: string;
}

/**
 * The tooltip every Forme chart renders: a floating panel with a heading, then
 * one row per series with its colour, its name and its value right-aligned in
 * tabular figures so a column of numbers lines up.
 *
 * It brings its own panel because TanStack leaves a custom tooltip body's
 * container bare, so the body can be whatever surface the app uses.
 */
export function ChartTooltip({
  title,
  rows,
  indicator = "dot",
}: {
  title?: string;
  rows: readonly ChartTooltipRow[];
  /** `dot` for bars and areas, `line` for lines, matching what the series looks like. */
  indicator?: "dot" | "line";
}) {
  return (
    <div className="flex min-w-36 flex-col gap-1.5 rounded-xl floating px-3 py-2 text-popover-foreground">
      {title ? <p className="text-caption-1-medium text-foreground">{title}</p> : null}
      <ul className="flex flex-col gap-1">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn(
                "shrink-0",
                indicator === "line" ? "h-0.5 w-3 rounded-full" : "size-2.5 rounded-sm",
              )}
              style={{ background: row.color }}
            />
            <span className="text-caption-1-regular text-muted-foreground">{row.label}</span>
            <span className="ml-auto pl-3 font-mono text-caption-1-medium text-foreground tabular-nums">
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A row of swatches naming each series, in the order its colours were assigned. */
export function ChartLegend({
  items,
  indicator = "dot",
  className,
}: {
  items: readonly { label: string; color: string }[];
  indicator?: "dot" | "line";
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap justify-center gap-x-4 gap-y-1.5", className)}>
      {items.map((item) => (
        <li
          key={item.label}
          className="flex items-center gap-1.5 text-caption-1-regular text-muted-foreground"
        >
          <span
            aria-hidden
            className={indicator === "line" ? "h-0.5 w-3 rounded-full" : "size-2.5 rounded-sm"}
            style={{ background: item.color }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
