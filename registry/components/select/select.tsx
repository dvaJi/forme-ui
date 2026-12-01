"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useId, useState } from "react";
import type { ComponentProps } from "react";

import { renderAsChild } from "../../lib/as-child";
import { cn } from "../../lib/cn";
import { duration, ease } from "../../lib/motion";

export type SelectItemDescription = { value: unknown; label: React.ReactNode };

/**
 * What the value component needs to animate toward.
 *
 * Carried here rather than read out of Base UI, whose select store is internal:
 * `items` is the one thing the root already knows that says which label sits at
 * which position, and position is what decides the direction of the roll.
 */
interface SelectContextValue {
  items: readonly SelectItemDescription[] | undefined;
  value: unknown;
}

const SelectContext = createContext<SelectContextValue | null>(null);

/**
 * The ids a `SelectField` publishes for its control.
 *
 * Base UI derives a trigger's `aria-labelledby` as `${rootId}-label`, so the
 * field's job is to hand the root an id and name its label to match. That is the
 * whole contract — a `<label for>` cannot be used here, because the trigger is a
 * button and a label may only point at a form control.
 */
interface SelectFieldContextValue {
  label: React.ReactNode;
  /** The id `Select.Label` renders, so the trigger can name itself from it. */
  labelId: string | undefined;
  description: React.ReactNode;
  descriptionId: string | undefined;
}

const SelectFieldContext = createContext<SelectFieldContextValue | null>(null);

export type SelectRootProps = ComponentProps<typeof SelectPrimitive.Root>;

/**
 * The select and the root of it.
 *
 * **The value rolls in the direction of the list.** Choosing an option further
 * down makes the new label rise from below; choosing one further up drops it from
 * above. The motion is the information — it says "you moved down the list",
 * which a crossfade cannot — and it costs nothing to read.
 *
 * That needs two things the primitive does not hand out: the label for the
 * current value, and its index among the others. Both come from `items`, so the
 * roll only happens when a caller passes it. Without `items` the value renders
 * plainly, which is what a select with dynamic or unknown options gets — no
 * animation rather than a guess at one.
 */
export function Select({
  items,
  value: valueProp,
  defaultValue,
  id,
  onValueChange,
  children,
  ...props
}: SelectRootProps & { items?: readonly SelectItemDescription[] }) {
  // A mirror for the uncontrolled case: Base UI holds the real value, but the
  // value component has to know it to pick a direction, and a parent that never
  // passes `value` would otherwise leave it in the dark.
  const [uncontrolled, setUncontrolled] = useState<unknown>(defaultValue);
  const value = valueProp !== undefined ? valueProp : uncontrolled;
  const field = useContext(SelectFieldContext);

  return (
    <SelectContext.Provider value={{ items, value }}>
      <SelectPrimitive.Root
        id={id}
        items={items}
        value={valueProp}
        defaultValue={defaultValue}
        onValueChange={(next, details) => {
          if (valueProp === undefined) setUncontrolled(next);
          onValueChange?.(next, details);
        }}
        {...props}
      >
        {/* A plain element rather than `Select.Label`, which owns its own id and
            only publishes it after hydration. Naming it ourselves is what lets a
            server-rendered trigger carry `aria-labelledby` at all. */}
        {field?.label ? (
          <span id={field.labelId} className="text-body-medium">
            {field.label}
          </span>
        ) : null}
        {children}
        {field?.description ? (
          <p id={field.descriptionId} className="text-caption-1-regular text-muted-foreground">
            {field.description}
          </p>
        ) : null}
      </SelectPrimitive.Root>
    </SelectContext.Provider>
  );
}

export interface SelectTriggerProps extends ComponentProps<typeof SelectPrimitive.Trigger> {
  /** Render as the single child element instead of a `<button>`, keeping the trigger behaviour. */
  asChild?: boolean;
}

export function SelectTrigger({ className, asChild, children, ...props }: SelectTriggerProps) {
  const field = useContext(SelectFieldContext);

  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      // Set here rather than left to Base UI's label registration, which is a
      // store value populated after hydration: before that the trigger renders
      // unnamed, and a server-rendered form ships without the association. The
      // id is the same one `Select.Label` uses, so both paths agree.
      aria-labelledby={props["aria-labelledby"] ?? field?.labelId}
      aria-describedby={props["aria-describedby"] ?? field?.descriptionId}
      className={cn(
        // The field recipe, copied from `Input`, not the button recipe. A select
        // is a field that opens a list; beside an input the two have to read as
        // the same kind of object. `bg-button-secondary` gave it the filled
        // gradient of a control you press, which is why a row of inputs and
        // selects looked broken rather than aligned.
        // `text-start` is not redundant. The trigger is a `<button>`, and the
        // browser centres a button's text by default: without this the value
        // sits in the middle of the field instead of against its start edge,
        // which no other field does.
        "group flex h-9 w-full items-center justify-between gap-3 rounded-md border border-control-border bg-card px-3 text-start text-body-regular text-foreground well",
        "hover:border-control-border-hover",
        "focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        // Open is a state of the same field: the border firms up, the surface
        // stays put. Nothing swaps to a second background.
        "data-[popup-open]:border-ring",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className,
      )}
      {...renderAsChild(asChild, children)}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon>
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-fast ease-standard group-data-[popup-open]:rotate-180"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

export interface SelectValueProps extends ComponentProps<typeof SelectPrimitive.Value> {}

/**
 * The chosen label, in the trigger.
 *
 * The visible copy is animated and hidden from assistive technology; the real
 * label lives in a sibling that is visually hidden but not `aria-hidden`. Two
 * copies on purpose: during an exit both labels are mounted, and a screen reader
 * reading "Europe leaving, United States arriving" is worse than silence. The
 * hidden copy is the only one read, and it always holds exactly one value.
 *
 * `initial={false}` keeps a select that already has a value from animating at
 * paint — it is already chosen, not being chosen.
 */
export function SelectValue({ className, children, ...props }: SelectValueProps) {
  const context = useContext(SelectContext);
  const reduce = useReducedMotion();
  const items = context?.items;

  if (!items) {
    return (
      <SelectPrimitive.Value
        data-slot="select-value"
        className={cn("min-w-0 truncate", className)}
        {...props}
      >
        {children}
      </SelectPrimitive.Value>
    );
  }

  return (
    <RollingValue items={items} reduce={reduce} className={className} {...props}>
      {children}
    </RollingValue>
  );
}

interface RollingValueProps extends SelectValueProps {
  items: readonly SelectItemDescription[];
  reduce: boolean | null;
}

function RollingValue({
  items,
  reduce,
  className,
  children,
  placeholder,
  ...props
}: RollingValueProps) {
  const context = useContext(SelectContext);
  const value = context?.value;

  const index = items.findIndex((item) => Object.is(item.value, value));
  const item = index >= 0 ? items[index] : undefined;
  const isEmpty = item === undefined;

  // Direction is tracked as state rather than derived, because it belongs to the
  // transition: which way the last change went, not which way the next one will.
  const [previous, setPrevious] = useState(index);
  const [direction, setDirection] = useState(1);
  if (previous !== index) {
    setPrevious(index);
    setDirection(index > previous ? 1 : -1);
  }

  const roll = {
    enter: { opacity: 0, y: `${direction * 0.35}em`, filter: "blur(2px)" },
    center: { opacity: 1, y: "0em", filter: "blur(0px)" },
    exit: { opacity: 0, y: `${direction * -0.3}em`, filter: "blur(1px)" },
  };

  return (
    <span
      data-slot="select-value"
      data-placeholder={isEmpty ? "" : undefined}
      className={cn("flex min-w-0 flex-1 items-center", className)}
    >
      {/* The one a screen reader hears: always exactly one label, never animated. */}
      <SelectPrimitive.Value className="sr-only" placeholder={placeholder} {...props}>
        {children}
      </SelectPrimitive.Value>

      <MotionConfig reducedMotion="user">
        {/* One grid cell, two absolute layers: the outgoing and incoming labels
            overlap in place instead of sitting side by side. `mode="popLayout"`
            would let them share the row for a frame and shove the trigger wider,
            which is the one thing a select must never do while it is being read.
            Both children are pinned to `[grid-area:1/1]` for that reason. */}
        <span aria-hidden className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)]">
          <AnimatePresence initial={false} custom={direction}>
            <motion.span
              key={isEmpty ? "__placeholder" : `value-${String(index)}`}
              className={cn("min-w-0 truncate [grid-area:1/1]", isEmpty && "text-muted-foreground")}
              initial="enter"
              animate="center"
              exit="exit"
              variants={
                reduce
                  ? {
                      enter: { opacity: 0 },
                      center: { opacity: 1 },
                      exit: { opacity: 0 },
                    }
                  : roll
              }
              transition={
                reduce
                  ? { duration: duration.fast }
                  : {
                      opacity: { duration: duration.standard, ease: ease.entrance },
                      y: { duration: duration.standard, ease: ease.entrance },
                      filter: { duration: duration.standard, ease: ease.entrance },
                    }
              }
            >
              {item?.label ?? placeholder}
            </motion.span>
          </AnimatePresence>
        </span>
      </MotionConfig>
    </span>
  );
}

export interface SelectContentProps
  extends
    ComponentProps<typeof SelectPrimitive.Popup>,
    Pick<ComponentProps<typeof SelectPrimitive.Positioner>, "side" | "sideOffset" | "align"> {}

/**
 * The popup.
 *
 * A scroll affordance is not decoration: with a long list the popup is taller than
 * the room around the trigger, and a clipped row at the edge reads as a broken
 * item rather than as "there is more". The arrows appear only while the list can
 * actually scroll, and they are hover targets — a keyboard user has the arrow keys.
 */
export function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  ...props
}: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        className="z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            // `--anchor-width` is Base UI's version of the reference's
            // `--radix-select-trigger-width`: the menu matches the field it
            // belongs to, so a label never wraps in the list that names it.
            "w-(--anchor-width) min-w-(--anchor-width) max-h-[min(var(--available-height),20rem)] overflow-y-auto rounded-xl floating p-1.5 text-popover-foreground",
            "origin-(--transform-origin) transition-[opacity,scale,filter] duration-fast ease-entrance data-[ending-style]:ease-exit data-[ending-style]:scale-96 data-[ending-style]:opacity-0 data-[ending-style]:blur-[3px] data-[starting-style]:scale-96 data-[starting-style]:opacity-0 data-[starting-style]:blur-[3px]",
            className,
          )}
          {...props}
        >
          <SelectPrimitive.ScrollUpArrow className="grid h-7 place-items-center text-muted-foreground">
            <ChevronUp aria-hidden className="size-4" />
          </SelectPrimitive.ScrollUpArrow>
          {children}
          <SelectPrimitive.ScrollDownArrow className="grid h-7 place-items-center text-muted-foreground">
            <ChevronDown aria-hidden className="size-4" />
          </SelectPrimitive.ScrollDownArrow>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

export interface SelectItemProps extends ComponentProps<typeof SelectPrimitive.Item> {
  /** Renders destructive: for an option the reader should think twice about. */
  destructive?: boolean;
}

export function SelectItem({ className, destructive, children, ...props }: SelectItemProps) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        // A 36px row, which is the reference's `min-height`, and enough end
        // padding that a long label never collides with the check. The check
        // sits at the end rather than floating with `justify-between`, so rows
        // of different lengths still line their marks up.
        "relative flex min-h-9 cursor-default select-none items-center rounded-sm py-1.5 ps-2.5 pe-8 text-body-regular outline-none",
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        destructive
          ? "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
          : "text-foreground",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="min-w-0 flex-1 truncate">
        {children}
      </SelectPrimitive.ItemText>
      {/* The check condenses in rather than appearing, and only for the chosen
          row — so the list does not flicker a column of marks as the value moves.
          `keepMounted` is off: an exit here would leave a check beside a row that
          is no longer selected for a frame. */}
      <SelectPrimitive.ItemIndicator className="absolute end-2.5 grid size-3.5 shrink-0 place-items-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.6, filter: "blur(2px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: duration.fast, ease: ease.entrance }}
          className="inline-flex"
        >
          <Check aria-hidden className="size-3.5" />
        </motion.span>
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

export function SelectLabel({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.GroupLabel>) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn(
        "px-2 pb-1 pt-2 text-caption-2-semibold uppercase tracking-[0.1em] text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function SelectGroup({ className, ...props }: ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" className={cn(className)} {...props} />;
}

export interface SelectFieldProps extends ComponentProps<"div"> {
  /** The visible label. Names the trigger for a screen reader. */
  label?: React.ReactNode;
  /** Help text under the field, announced as the description. */
  description?: React.ReactNode;
}

/**
 * The field wrapper: a label, the select, and a description.
 *
 * Optional, because a select inside a toolbar or a table cell has no room for a
 * label and takes an `aria-label` on its trigger instead. Where there is room,
 * this is what makes the control look like every other field in a form: the same
 * `gap-1.5`, the same label step, the same caption underneath.
 *
 * **It renders no label of its own**, and that is deliberate. The visible text
 * is drawn by `Select.Label` inside the root, which is the only place Base UI
 * can register it — a `<label for>` cannot work, because the trigger is a button
 * and a label may only point at a form control. So this component is the layout
 * and the words; the association is the select's job.
 */
export function SelectField({
  label,
  description,
  className,
  children,
  ...props
}: SelectFieldProps) {
  const id = useId();

  return (
    <SelectFieldContext.Provider
      value={{
        label,
        labelId: label ? `${id}-label` : undefined,
        description,
        descriptionId: description ? `${id}-description` : undefined,
      }}
    >
      <div data-slot="select-field" className={cn("grid gap-1.5", className)} {...props}>
        {children}
      </div>
    </SelectFieldContext.Provider>
  );
}
