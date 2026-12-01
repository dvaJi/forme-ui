import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import type { ComponentProps } from "react";

import { renderAsChild } from "../../lib/as-child";
import { cn } from "../../lib/cn";

export type DropdownRootProps = ComponentProps<typeof MenuPrimitive.Root>;

/**
 * The dropdown, and the root of it.
 *
 * Everything inside is Base UI: typeahead, roving focus, `aria-expanded`, the
 * portal and the collision handling. None of that is ours to write, which is the
 * point of the primitive layer — what Forme adds is the surface and the motion.
 */
export function Dropdown({ ...props }: DropdownRootProps) {
  return <MenuPrimitive.Root {...props} />;
}

export interface DropdownTriggerProps extends ComponentProps<typeof MenuPrimitive.Trigger> {
  /** Render as the single child element instead of a `<button>`, keeping the trigger behaviour. */
  asChild?: boolean;
}

export function DropdownTrigger({ className, asChild, children, ...props }: DropdownTriggerProps) {
  return (
    <MenuPrimitive.Trigger
      data-slot="dropdown-trigger"
      className={cn(
        "inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-button-secondary bg-button-secondary px-3 text-body-medium text-text-primary",
        "hover:border-control-border-hover/60 active:border-control-border-active/40",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "data-[popup-open]:bg-none data-[popup-open]:bg-muted data-[popup-open]:border-control-border-active/40",
        className,
      )}
      {...renderAsChild(asChild, children)}
      {...props}
    >
      {children}
    </MenuPrimitive.Trigger>
  );
}

export interface DropdownContentProps
  extends
    ComponentProps<typeof MenuPrimitive.Popup>,
    Pick<ComponentProps<typeof MenuPrimitive.Positioner>, "side" | "sideOffset" | "align"> {}

/**
 * The menu surface.
 *
 * `Raw` payload aside, the positioner is what decides where this goes and the
 * popup is what it looks like — split so the consumer can pass `side` without
 * having to know there is a positioner at all.
 */
export function DropdownContent({
  className,
  children,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  ...props
}: DropdownContentProps) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        // The stacking order belongs on the positioner: it is the layer that is
        // placed, so a z-index on the popup alone leaves the menu under a dialog.
        className="z-50"
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-content"
          className={cn(
            "z-50 min-w-48 origin-(--transform-origin) rounded-xl floating p-1.5 text-popover-foreground",
            "transition-[opacity,scale,filter] duration-fast ease-entrance data-[ending-style]:ease-exit data-[ending-style]:scale-96 data-[ending-style]:opacity-0 data-[ending-style]:blur-[3px] data-[starting-style]:scale-96 data-[starting-style]:opacity-0 data-[starting-style]:blur-[3px]",
            className,
          )}
          {...props}
        >
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

export interface DropdownItemProps extends ComponentProps<typeof MenuPrimitive.Item> {
  /** Renders destructive: a red item for an action that cannot be undone. */
  destructive?: boolean;
}

export function DropdownItem({ className, destructive, ...props }: DropdownItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-item"
      className={cn(
        "flex cursor-default select-none items-center gap-2.5 rounded-md px-2 py-1.5 text-body-2-regular outline-none",
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        destructive
          ? "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
          : "text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownLabel({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.GroupLabel>) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-label"
      className={cn(
        "px-2 pb-1 pt-2 text-caption-2-semibold uppercase tracking-[0.1em] text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownGroup({ className, ...props }: ComponentProps<typeof MenuPrimitive.Group>) {
  return <MenuPrimitive.Group data-slot="dropdown-group" className={cn(className)} {...props} />;
}

export function DropdownSeparator({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-separator"
      className={cn("-mx-1.5 my-1 h-px border-t border-border", className)}
      {...props}
    />
  );
}

/**
 * A menu item that is a checkbox.
 *
 * The indicator is rendered by the consumer through `CheckedIcon` rather than
 * baked in, because the check is the one part of a checkbox item that varies
 * with brand — and because Base UI renders it whether or not the item is checked,
 * which is a slot rather than a prop for exactly this reason.
 */
export interface DropdownCheckboxItemProps extends ComponentProps<
  typeof MenuPrimitive.CheckboxItem
> {
  /** Shown in the indicator slot when the item is checked. */
  icon?: React.ReactNode;
}

export function DropdownCheckboxItem({
  className,
  children,
  icon,
  ...props
}: DropdownCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-checkbox-item"
      className={cn(
        "flex cursor-default select-none items-center gap-2.5 rounded-md px-2 py-1.5 text-body-2-regular text-foreground outline-none",
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <MenuPrimitive.CheckboxItemIndicator className="grid size-3.5 shrink-0 place-items-center">
        {icon}
      </MenuPrimitive.CheckboxItemIndicator>
      <span className="min-w-0 flex-1">{children}</span>
    </MenuPrimitive.CheckboxItem>
  );
}
