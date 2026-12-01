import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";

export function Timeline({ className, ...props }: ComponentProps<"ol">) {
  return <ol data-slot="timeline" className={cn("flex flex-col", className)} {...props} />;
}

export type TimelineTone = "neutral" | "brand" | "success" | "warning" | "destructive";

export interface TimelineItemProps extends Omit<ComponentProps<"li">, "title"> {
  title: ReactNode;
  /** A preformatted time. Wrap it in `<time dateTime>` if you have the ISO value. */
  time?: ReactNode;
  /** Replaces the dot: an avatar, an icon. Sized to 24px. */
  marker?: ReactNode;
  tone?: TimelineTone;
}

const tones = {
  neutral: "bg-text-tertiary",
  brand: "bg-brand",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
} satisfies Record<TimelineTone, string>;

/**
 * One event in an activity feed.
 *
 * The rail is drawn by each item rather than by the list, and stops at the last
 * one with `group-last`, so the line never runs past the final event into empty
 * space — the detail that separates a feed from a list with a border on it.
 */
export function TimelineItem({
  title,
  time,
  marker,
  tone = "neutral",
  className,
  children,
  ...props
}: TimelineItemProps) {
  return (
    <li data-slot="timeline-item" className={cn("group relative flex gap-3", className)} {...props}>
      <div className="relative flex w-6 shrink-0 justify-center">
        <span aria-hidden className="absolute top-7 bottom-0 w-px bg-border group-last:hidden" />
        {marker ? (
          <span className="relative grid size-6 place-items-center overflow-hidden rounded-full border border-border bg-card text-muted-foreground [&_svg]:size-3.5">
            {marker}
          </span>
        ) : (
          <span className="relative mt-1.5 grid size-3 place-items-center rounded-full bg-background ring-1 ring-border">
            <span aria-hidden className={cn("size-1.5 rounded-full", tones[tone])} />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 pb-6 group-last:pb-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <p className="text-body-2-medium text-foreground">{title}</p>
          {time ? <p className="text-caption-1-regular text-muted-foreground">{time}</p> : null}
        </div>
        {children ? (
          <div className="mt-1 text-body-2-regular text-muted-foreground">{children}</div>
        ) : null}
      </div>
    </li>
  );
}
