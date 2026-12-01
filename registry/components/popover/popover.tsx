import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import type { ComponentProps } from "react";

import { renderAsChild } from "../../lib/as-child";
import { cn } from "../../lib/cn";

export type PopoverRootProps = ComponentProps<typeof PopoverPrimitive.Root>;

export function Popover({ ...props }: PopoverRootProps) {
  return <PopoverPrimitive.Root {...props} />;
}

export interface PopoverTriggerProps extends ComponentProps<typeof PopoverPrimitive.Trigger> {
  /** Render as the single child element instead of a `<button>`, keeping the trigger behaviour. */
  asChild?: boolean;
}

export function PopoverTrigger({ className, asChild, children, ...props }: PopoverTriggerProps) {
  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-trigger"
      className={cn("inline-flex", className)}
      {...renderAsChild(asChild, children)}
      {...props}
    >
      {children}
    </PopoverPrimitive.Trigger>
  );
}

export interface PopoverContentProps
  extends
    ComponentProps<typeof PopoverPrimitive.Popup>,
    Pick<ComponentProps<typeof PopoverPrimitive.Positioner>, "side" | "sideOffset" | "align"> {}

/**
 * The popover surface.
 *
 * The `Title` and `Description` are separate parts rather than a heading and a
 * paragraph, which is what makes the popover announced as a dialog with a name —
 * the one thing a hand-rolled popover never gets right.
 */
export function PopoverContent({
  className,
  children,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        className="z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "z-50 w-72 origin-(--transform-origin) rounded-xl floating p-4 text-popover-foreground",
            "transition-[opacity,scale,filter] duration-fast ease-entrance data-[ending-style]:ease-exit data-[ending-style]:scale-96 data-[ending-style]:opacity-0 data-[ending-style]:blur-[3px] data-[starting-style]:scale-96 data-[starting-style]:opacity-0 data-[starting-style]:blur-[3px]",
            className,
          )}
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export function PopoverTitle({
  className,
  ...props
}: ComponentProps<typeof PopoverPrimitive.Title>) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-body-medium text-foreground", className)}
      {...props}
    />
  );
}

export function PopoverDescription({
  className,
  ...props
}: ComponentProps<typeof PopoverPrimitive.Description>) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("mt-1.5 text-body-2-regular text-muted-foreground", className)}
      {...props}
    />
  );
}

export function PopoverClose({
  className,
  ...props
}: ComponentProps<typeof PopoverPrimitive.Close>) {
  return (
    <PopoverPrimitive.Close
      data-slot="popover-close"
      className={cn("text-body-2-regular text-brand underline-offset-2 hover:underline", className)}
      {...props}
    />
  );
}
