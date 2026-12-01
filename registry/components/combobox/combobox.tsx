"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { Check, ChevronDown, X } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

/**
 * The combobox, in the shadcn shape.
 *
 * A composable set rather than one config object, because that is how a
 * developer who already knows shadcn expects to write it and it costs nothing
 * to keep: `<Combobox value={…} onValueChange={…}><ComboboxInput /><ComboboxContent><ComboboxItem /></ComboboxContent></Combobox>`.
 *
 * Everything behavioural is Base UI: the combobox and listbox roles, the active
 * option announced as you arrow through, filtering via `Intl.Collator`, the
 * popup's collision handling, and focus that never leaves the input. What Forme
 * adds is the surface, the end slot, and the entrance.
 *
 * The root is deliberately thin. Base UI is generic over the value type — a
 * string, an object with `value` and `label`, or anything with
 * `itemToStringLabel` — and a wrapper that narrowed that to `string` would take
 * the useful half away. `Combobox` therefore forwards the generic straight
 * through, including `multiple`.
 */

export type ComboboxRootProps<
  Value = string,
  Multiple extends boolean | undefined = false,
  Item = Value,
> = ComponentProps<typeof ComboboxPrimitive.Root<Value, Multiple, Item>>;

export function Combobox<
  Value = string,
  Multiple extends boolean | undefined = false,
  Item = Value,
>(props: ComboboxRootProps<Value, Multiple, Item>) {
  return <ComboboxPrimitive.Root {...props} />;
}

export interface ComboboxInputGroupProps extends ComponentProps<
  typeof ComboboxPrimitive.InputGroup
> {}

/**
 * The field: a sunken box that owns the focus ring for the whole control.
 *
 * The ring is `focus-within` rather than `focus-visible` on the input, because
 * clicking the trigger button moves focus off the input and the field would
 * otherwise lose its edge while the popup is open. `data-popup-open` firms the
 * border at the same time, which is the signal that survives the popup stealing
 * focus.
 */
export function ComboboxInputGroup({ className, ...props }: ComboboxInputGroupProps) {
  return (
    <ComboboxPrimitive.InputGroup
      data-slot="combobox-input-group"
      className={cn(
        "relative flex h-9 w-full items-center gap-1.5 rounded-md border border-control-border bg-card well ps-3 pe-1.5",
        "hover:border-control-border-hover",
        "focus-within:border-ring data-[popup-open]:border-ring",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export interface ComboboxInputProps extends ComponentProps<typeof ComboboxPrimitive.Input> {}

export function ComboboxInput({ className, ...props }: ComboboxInputProps) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-input"
      className={cn(
        "h-full min-w-0 flex-1 bg-transparent text-body-regular text-foreground outline-none placeholder:text-text-disabled",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The selected value, for a trigger-shaped combobox.
 *
 * `Combobox.Value` renders no element of its own — it is a text node — so it
 * cannot carry a class. The wrapper is what gets the truncation and the
 * `select-none`: the text sits inside a form field, so highlighting it would
 * paint a browser selection over the control.
 */
export interface ComboboxValueProps extends ComponentProps<typeof ComboboxPrimitive.Value> {
  className?: string;
}

export function ComboboxValue({ className, ...props }: ComboboxValueProps) {
  return (
    <span
      data-slot="combobox-value"
      className={cn("min-w-0 flex-1 truncate select-none", className)}
    >
      <ComboboxPrimitive.Value {...props} />
    </span>
  );
}

export interface ComboboxTriggerProps extends ComponentProps<typeof ComboboxPrimitive.Trigger> {}

export function ComboboxTrigger({ className, children, ...props }: ComboboxTriggerProps) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn(
        // `group` is what the chevron below reads its open state from.
        "group grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground",
        "hover:bg-accent hover:text-foreground",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    >
      {children ?? (
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform duration-fast ease-standard group-data-[popup-open]:rotate-180"
        />
      )}
    </ComboboxPrimitive.Trigger>
  );
}

/** Empties the field. Renders only while there is something to clear. */
export function ComboboxClear({
  className,
  ...props
}: ComponentProps<typeof ComboboxPrimitive.Clear>) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      className={cn(
        "grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground",
        "hover:bg-accent hover:text-foreground",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    >
      <X aria-hidden className="size-3.5" />
    </ComboboxPrimitive.Clear>
  );
}

export interface ComboboxContentProps
  extends
    ComponentProps<typeof ComboboxPrimitive.Popup>,
    Pick<ComponentProps<typeof ComboboxPrimitive.Positioner>, "side" | "sideOffset" | "align"> {}

/**
 * The popup.
 *
 * Same split as the Select and the Dropdown: the positioner decides where it
 * goes, the popup decides what it looks like, and the caller passes `side`
 * without having to know a positioner exists. It grows from its trigger
 * (`origin-(--transform-origin)`) and exits faster than it enters.
 */
export function ComboboxContent({
  className,
  children,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  ...props
}: ComboboxContentProps) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        className="z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          className={cn(
            "max-h-[min(var(--available-height),20rem)] w-(--anchor-width) overflow-y-auto rounded-xl floating p-1.5 text-popover-foreground",
            "origin-(--transform-origin) transition-[opacity,scale,filter] duration-fast ease-entrance data-[ending-style]:ease-exit data-[ending-style]:scale-96 data-[ending-style]:opacity-0 data-[ending-style]:blur-[3px] data-[starting-style]:scale-96 data-[starting-style]:opacity-0 data-[starting-style]:blur-[3px]",
            className,
          )}
          {...props}
        >
          {children}
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

export function ComboboxList({
  className,
  ...props
}: ComponentProps<typeof ComboboxPrimitive.List>) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn("flex flex-col", className)}
      {...props}
    />
  );
}

export interface ComboboxItemProps extends ComponentProps<typeof ComboboxPrimitive.Item> {
  /** Renders destructive: for an option the reader should think twice about. */
  destructive?: boolean;
}

/**
 * One option.
 *
 * The check sits at the end and only mounts while chosen, so the row's text
 * never shifts sideways as the selection moves. That is the difference from the
 * Select, whose indicator is always present as an empty box.
 */
export function ComboboxItem({ className, destructive, children, ...props }: ComboboxItemProps) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        "flex cursor-default select-none items-center justify-between gap-3 rounded-md px-2 py-1.5 text-body-2-regular outline-none",
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        destructive
          ? "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
          : "text-foreground",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <ComboboxPrimitive.ItemIndicator className="grid size-3.5 shrink-0 place-items-center">
        <Check aria-hidden className="size-3.5" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

export function ComboboxEmpty({
  className,
  children = "No matches",
  ...props
}: ComponentProps<typeof ComboboxPrimitive.Empty>) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      // Base UI asks for this element to stay mounted so it can announce
      // changes; `:empty` is how it disappears instead of sitting in the DOM
      // taking up height.
      className={cn(
        "px-2 py-6 text-center text-body-2-regular text-muted-foreground empty:hidden",
        className,
      )}
      {...props}
    >
      {children}
    </ComboboxPrimitive.Empty>
  );
}

export function ComboboxGroup({
  className,
  ...props
}: ComponentProps<typeof ComboboxPrimitive.Group>) {
  return (
    <ComboboxPrimitive.Group data-slot="combobox-group" className={cn(className)} {...props} />
  );
}

/**
 * Renders the items inside a group.
 *
 * `ComboboxList` takes a render function for a flat list, but a group's children
 * is plain `ReactNode` — so a grouped list needs this around its function, which
 * is also what ties the rendered items to the group's own `items` array.
 */
export function ComboboxCollection({
  ...props
}: ComponentProps<typeof ComboboxPrimitive.Collection>) {
  return <ComboboxPrimitive.Collection {...props} />;
}

export function ComboboxLabel({
  className,
  ...props
}: ComponentProps<typeof ComboboxPrimitive.GroupLabel>) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn(
        "px-2 pt-2 pb-1 text-caption-2-semibold uppercase tracking-[0.1em] text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function ComboboxSeparator({
  className,
  ...props
}: ComponentProps<typeof ComboboxPrimitive.Separator>) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("mx-2 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}
