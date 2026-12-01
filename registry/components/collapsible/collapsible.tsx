"use client";

import { ChevronDown } from "lucide-react";
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import type { ComponentProps } from "react";

import { renderAsChild } from "../../lib/as-child";
import { cn } from "../../lib/cn";

/**
 * A section that opens and closes, with its trigger and its panel.
 *
 * **The height is CSS, not JavaScript.** Base UI publishes the panel's measured
 * height as `--collapsible-panel-height` while it is open, so the panel is a
 * plain `h-(--collapsible-panel-height)` with a transition. That is why there is
 * no ResizeObserver and no imperative animation here: the height lands in one
 * transition, the content inside keeps its own layout, and text never reflows
 * mid-animation the way it does when a wrapper is measured and pinned.
 *
 * The panel unmounts when closed unless you ask it not to (`keepMounted`), which
 * is right by default: a closed panel's contents are not in the tab order, not
 * found by find-in-page, and not read out. `hiddenUntilFound` is the opposite
 * trade — the browser's own search can open it.
 */
export function Collapsible({ ...props }: ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

export interface CollapsibleTriggerProps extends ComponentProps<
  typeof CollapsiblePrimitive.Trigger
> {
  /** Render as the single child element instead of a `<button>`, keeping the trigger behaviour. */
  asChild?: boolean;
}

export function CollapsibleTrigger({
  className,
  asChild,
  children,
  ...props
}: CollapsibleTriggerProps) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      // `group` is what an indicator inside reads its open state from, and
      // `data-panel-open` is set by Base UI on the trigger itself.
      className={cn(
        "group flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-start text-body-2-medium text-foreground",
        "hover:bg-accent",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...renderAsChild(asChild, children)}
      {...props}
    >
      {children}
    </CollapsiblePrimitive.Trigger>
  );
}

export interface CollapsiblePanelProps extends ComponentProps<typeof CollapsiblePrimitive.Panel> {
  /** Padding and layout for the content, inside the clipping wrapper. */
  innerClassName?: string;
}

/**
 * The panel.
 *
 * `h-(--collapsible-panel-height)` with the starting and ending styles at zero
 * is the whole animation: Base UI measures the content and writes the variable,
 * the browser transitions the height, and `overflow-hidden` keeps the content
 * from spilling while it is shorter than its contents. Reduced motion collapses
 * the duration to nothing through the foundation's global rule, so there is no
 * branch to write here.
 */
export function CollapsiblePanel({
  className,
  innerClassName,
  children,
  ...props
}: CollapsiblePanelProps) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-panel"
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-standard ease-standard",
        "data-[ending-style]:h-0 data-[starting-style]:h-0",
        className,
      )}
      {...props}
    >
      <div className={cn("px-2 pt-1 pb-2", innerClassName)}>{children}</div>
    </CollapsiblePrimitive.Panel>
  );
}

/**
 * The chevron, turned to point at the open state.
 *
 * It reads `group-data-[panel-open]` from the trigger rather than taking a prop,
 * so it works unchanged wherever it sits inside one.
 */
export function CollapsibleIndicator({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="collapsible-indicator"
      aria-hidden="true"
      className={cn(
        "ms-auto inline-flex shrink-0 items-center justify-center text-muted-foreground",
        "transition-transform duration-standard ease-standard group-data-[panel-open]:rotate-180",
        className,
      )}
      {...props}
    >
      {children ?? <ChevronDown className="size-4" />}
    </span>
  );
}
