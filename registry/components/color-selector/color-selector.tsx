"use client";

import { arc, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useId, useState } from "react";
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";

/**
 * The selection ring hops to the next swatch over a low arc instead of sliding.
 * `arc` bends with distance, so a neighbour gets a few pixels of hop while a jump
 * across a row of eight clears the gap — it reads as one ring moving, not a
 * second swatch lighting up.
 */
const SELECTION_HOP = {
  ...spring.snappy,
  layout: { ...spring.snappy, path: arc({ strength: -0.2 }) },
};

interface ColorSelectorContextValue {
  value: string;
  select: (value: string) => void;
  name: string;
  disabled: boolean;
  required: boolean;
}

const ColorSelectorContext = createContext<ColorSelectorContextValue | null>(null);

export interface ColorSelectorProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange" | "defaultValue"
> {
  /** The selected value, for controlled use. */
  value?: string;
  /** The initial value when uncontrolled. Default `""` */
  defaultValue?: string;
  /** Called with the item's value when the selection changes. */
  onValueChange?: (value: string) => void;
  /** The radio name used in form submission. Generated when omitted. */
  name?: string;
  /** Requires a choice before the form submits. Default false */
  required?: boolean;
  /** Dims the whole group and stops every swatch from being picked. */
  disabled?: boolean;
}

/**
 * A row of colours where exactly one is chosen.
 *
 * **It is a radio group, natively.** The swatches are real `<input type="radio">`
 * elements in one fieldset, so form submission, `required`, arrow keys, and
 * screen-reader grouping all come from the browser. A div with `aria-checked`
 * looks the same and needs every one of those reimplemented.
 *
 * **The selection ring is a shared layout element**, which is why one ring hops
 * between swatches instead of appearing and disappearing. `arc` gives the hop its
 * path: a spring alone travels in a straight line, and two adjacent circles read
 * as one sliding through the other.
 */
export function ColorSelector({
  value,
  defaultValue = "",
  onValueChange,
  name,
  required = false,
  disabled = false,
  className,
  children,
  ...props
}: ColorSelectorProps) {
  const id = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const current = value ?? uncontrolled;

  return (
    <ColorSelectorContext.Provider
      value={{
        value: current,
        select: (next) => {
          if (next === current) return;
          if (value === undefined) setUncontrolled(next);
          onValueChange?.(next);
        },
        name: name ?? id,
        disabled,
        required,
      }}
    >
      <fieldset {...props} disabled={disabled} className={cn("min-w-0 border-0 p-0", className)}>
        <LayoutGroup id={id}>{children}</LayoutGroup>
      </fieldset>
    </ColorSelectorContext.Provider>
  );
}

export type ColorSelectorLabelProps = ComponentProps<"legend">;

export function ColorSelectorLabel({ className, ...props }: ColorSelectorLabelProps) {
  return (
    <legend
      {...props}
      className={cn("mb-3 p-0 text-body-medium text-muted-foreground", className)}
    />
  );
}

export type ColorSelectorListProps = ComponentProps<"div">;

export function ColorSelectorList({ className, ...props }: ColorSelectorListProps) {
  return <div {...props} className={cn("flex flex-wrap items-center gap-3 p-1", className)} />;
}

export interface ColorSelectorItemProps extends Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "checked" | "defaultChecked" | "name" | "children" | "size"
> {
  /** The value reported and submitted when this colour is picked. */
  value: string;
  /** Any CSS colour, including a custom property. */
  color: string;
  /** Accessible colour name. The selection never relies on colour alone. */
  label: string;
  /** Applied to the visible swatch surface. */
  className?: string;
}

export function ColorSelectorItem({
  value,
  color,
  label,
  disabled = false,
  className,
  style,
  onChange,
  ...props
}: ColorSelectorItemProps) {
  const context = useContext(ColorSelectorContext);
  const reduce = useReducedMotion();
  if (!context) throw new Error("ColorSelectorItem must be used inside <ColorSelector>");

  const selected = context.value === value;
  const unavailable = disabled || context.disabled;

  return (
    <motion.label
      whileTap={reduce || unavailable ? undefined : { scale: 0.94 }}
      transition={spring.snappy}
      className={cn(
        "relative inline-flex shrink-0 rounded-full",
        unavailable ? "cursor-not-allowed opacity-40" : "cursor-pointer",
      )}
    >
      <input
        {...props}
        type="radio"
        name={context.name}
        value={value}
        checked={selected}
        disabled={unavailable}
        required={context.required}
        aria-label={label}
        onChange={(event) => {
          onChange?.(event);
          if (!event.defaultPrevented) context.select(value);
        }}
        className="peer sr-only"
      />
      <span
        aria-hidden
        style={style}
        className={cn(
          "relative flex size-11 items-center justify-center rounded-full border border-control-border bg-muted",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring",
          className,
        )}
      >
        {selected ? (
          <motion.span
            layoutId={reduce ? undefined : "color-selection"}
            initial={false}
            transition={SELECTION_HOP}
            className="pointer-events-none absolute -inset-1 rounded-full border-2 border-foreground/60"
          />
        ) : null}
        <span
          className="size-5 rounded-full ring-1 ring-black/5 ring-inset"
          style={{ backgroundColor: color }}
        />
      </span>
    </motion.label>
  );
}
