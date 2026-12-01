"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronRight } from "lucide-react";
import { cloneElement, isValidElement } from "react";
import type { ComponentProps, ReactElement, ReactNode } from "react";

import { cn } from "../../lib/cn";

/**
 * What an agent did, one line per step.
 *
 * ```tsx
 * <Trace label="Steps">
 *   <TraceItem status="done">
 *     <TraceTrigger>
 *       <TraceIcon><Search /></TraceIcon>
 *       <TraceTitle>Searched the web</TraceTitle>
 *       <TraceDescription>stripe proration</TraceDescription>
 *       <TraceStatus>5 results</TraceStatus>
 *     </TraceTrigger>
 *     <TraceContent>
 *       <Trace>…</Trace>
 *     </TraceContent>
 *   </TraceItem>
 * </Trace>
 * ```
 *
 * Reasoning, a tool call, a source, a plan step and a subagent run all have
 * the same shape — something the agent did and what came of it — so they are
 * all a TraceItem, and a summary can open into its steps and a step into its
 * output by nesting another Trace in TraceContent.
 *
 * The status lives on the item and every part reads it from the DOM: the title
 * sweeps while `running`, turns destructive on `error` and recedes while
 * `pending`, and TraceStatus shows the matching mark. No context, so the parts
 * can be rearranged or left out freely.
 *
 * A line does one of three things: opens its content (TraceTrigger), goes
 * somewhere or opens an overlay (`<TraceRow asChild>` around a link or a
 * dialog trigger), or nothing (a plain TraceRow).
 */
export function Trace({
  label,
  className,
  ...props
}: ComponentProps<"ol"> & {
  /** Names the list for screen readers: "Research", "Steps". */
  label?: string;
}) {
  return (
    <ol
      data-slot="trace"
      aria-label={label}
      className={cn("flex min-w-0 flex-col", className)}
      {...props}
    />
  );
}

export type TraceStatusValue = "done" | "running" | "error" | "pending";

export interface TraceItemProps extends Omit<ComponentProps<"li">, "onToggle"> {
  status?: TraceStatusValue;
  /** Whether TraceContent starts open. Uncontrolled. */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * One step. A Collapsible root drawn as a list item, so a TraceTrigger inside
 * it opens its TraceContent; with neither, it is just a line.
 *
 * The hairline down the side joins this step's icon to the next one, and stops
 * on the last step of each list.
 */
export function TraceItem({
  status = "done",
  defaultOpen,
  open,
  onOpenChange,
  className,
  children,
  ...props
}: TraceItemProps) {
  return (
    <Collapsible.Root
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
      render={
        <li
          data-slot="trace-item"
          data-status={status}
          aria-busy={status === "running" || undefined}
          className={cn("relative min-w-0 animate-enter", className)}
          {...props}
        />
      }
    >
      <span
        aria-hidden
        className="pointer-events-none absolute start-[13.5px] top-[26px] -bottom-1.5 w-px bg-border [:last-child>&]:hidden"
      />
      {children}
    </Collapsible.Root>
  );
}

// The row is a direct child of its item, so these selectors reach the parts of
// this step and never the steps nested in its content.
const ROW =
  "group/trace-row relative flex min-h-8 w-full min-w-0 items-center gap-2 rounded-md px-1.5 text-start outline-none";
const INTERACTIVE =
  "cursor-pointer hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-[panel-open]:bg-transparent data-[panel-open]:hover:bg-accent";

/** A line that opens the step's TraceContent. */
export function TraceTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof Collapsible.Trigger>) {
  return (
    <Collapsible.Trigger
      data-slot="trace-row"
      className={cn(ROW, INTERACTIVE, className as string)}
      {...props}
    >
      {children}
      <ChevronRight
        aria-hidden
        className="ms-auto size-3.5 shrink-0 text-text-tertiary transition-transform [[data-slot=trace-status]+&]:ms-0 duration-standard ease-standard group-data-[panel-open]/trace-row:rotate-90 rtl:-scale-x-100"
      />
    </Collapsible.Trigger>
  );
}

export interface TraceRowProps extends ComponentProps<"div"> {
  /** Merge onto the one child instead: a link, or a dialog, sheet or popover trigger. */
  asChild?: boolean;
}

/** A line that does not open anything here: plain, or a link or overlay trigger with `asChild`. */
export function TraceRow({ asChild, className, children, ...props }: TraceRowProps) {
  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<Record<string, unknown>>;
    return cloneElement(child, {
      ...props,
      "data-slot": "trace-row",
      className: cn(ROW, INTERACTIVE, className, child.props.className as string | undefined),
    });
  }
  return (
    <div data-slot="trace-row" className={cn(ROW, className)} {...props}>
      {children}
    </div>
  );
}

/** The step's icon, in a 16px column the hairline runs down. */
export function TraceIcon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="trace-icon"
      className={cn(
        "relative grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-3.5",
        "[[data-status=running]>[data-slot=trace-row]_&]:text-brand-strong",
        "[[data-status=error]>[data-slot=trace-row]_&]:text-destructive-strong",
        "[[data-status=pending]>[data-slot=trace-row]_&]:text-text-tertiary",
        className,
      )}
      {...props}
    />
  );
}

export function TraceTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-title"
      className={cn(
        "min-w-0 shrink truncate text-body-2-medium text-foreground",
        "[[data-status=running]>[data-slot=trace-row]_&]:text-sweep",
        "[[data-status=error]>[data-slot=trace-row]_&]:text-destructive-strong",
        "[[data-status=pending]>[data-slot=trace-row]_&]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** Quiet text after the title: a query, a path, a count. */
export function TraceDescription({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-description"
      className={cn("min-w-0 flex-1 truncate text-caption-1-regular text-text-tertiary", className)}
      {...props}
    />
  );
}

/**
 * The end of the line. While running it is a spinner, on error a cross, while
 * pending a ring; once done it shows its children ("1.2s", "5 results"). Each
 * state is written out for screen readers too.
 */
export function TraceStatus({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-status"
      className={cn(
        "ms-auto flex shrink-0 items-center gap-1.5 ps-2 text-caption-1-regular text-text-tertiary tnum",
        className,
      )}
      {...props}
    >
      <span className="hidden [[data-status=done]>[data-slot=trace-row]_&]:contents">
        {children}
      </span>
      <span className="hidden items-center gap-1.5 [[data-status=running]>[data-slot=trace-row]_&]:flex">
        <svg
          viewBox="0 0 16 16"
          aria-hidden
          className="size-3.5 animate-spin text-brand-strong motion-reduce:animate-none"
        >
          <circle
            cx="8"
            cy="8"
            r="6"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeWidth="2"
          />
          <path
            d="M14 8a6 6 0 0 0-6-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span className="sr-only">Running</span>
      </span>
      <span className="hidden items-center gap-1 text-destructive-strong [[data-status=error]>[data-slot=trace-row]_&]:flex">
        <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
          <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="m6 6 4 4m0-4-4 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span>Failed</span>
      </span>
      <span className="hidden [[data-status=pending]>[data-slot=trace-row]_&]:flex">
        <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
          <circle
            cx="8"
            cy="8"
            r="6.25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="2.5 2.4"
          />
        </svg>
        <span className="sr-only">Waiting</span>
      </span>
    </span>
  );
}

/**
 * What the step opens into: its output, its sources, or a nested Trace. Lined
 * up under the title, so the hairline runs past it to the next step.
 */
export function TraceContent({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Collapsible.Panel>, "children"> & { children?: ReactNode }) {
  return (
    <Collapsible.Panel
      data-slot="trace-content"
      className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-standard ease-standard data-[ending-style]:h-0 data-[starting-style]:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div
        className={cn(
          "ps-[30px] pe-1.5 pt-0.5 pb-2 text-body-2-regular text-muted-foreground",
          className as string,
        )}
      >
        {children}
      </div>
    </Collapsible.Panel>
  );
}
