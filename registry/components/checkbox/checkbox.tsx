"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";
import { duration, ease } from "../../lib/motion";

export type CheckboxRootProps = ComponentProps<typeof CheckboxPrimitive.Root>;

export interface CheckboxProps extends Omit<CheckboxRootProps, "children"> {
  /** The visible label. Rendered beside the box and part of the click target. */
  label?: React.ReactNode;
  /**
   * Supporting text under the label. Announced as the description rather than as
   * part of the name, so the control is still "Include the raw data as CSV" and
   * not that sentence plus an explanation.
   */
  description?: React.ReactNode;
  /** Renders destructive: a red box for a choice with consequences. */
  destructive?: boolean;
}

const CHECK = "m5 12.5 5 5 9-10.5";
const DASH = "M6 12h12";

/**
 * A checkbox and its label are one component, not two.
 *
 * **The label is a real `<label>`, and that is what makes clicking it work.**
 * Base UI renders a `<span role="checkbox">` for the box and a hidden native
 * `<input type="checkbox">` beside it, and the input carries the id. A
 * `<label htmlFor>` pointing at that id is a native activation path: clicking
 * the text dispatches a click on the input, the browser fires `change`, and Base
 * UI reports it through `onCheckedChange`. Naming the box with
 * `aria-labelledby` alone is not enough — it tells a screen reader what the
 * control is called, but a plain span is not a label and swallows the click.
 *
 * The label is a *sibling* of the box, not its parent. Wrapping it would make a
 * click on the box fire the box's own handler and then the label's forward,
 * toggling twice.
 *
 * The name and the description stay apart for the same reason: the name comes
 * from `aria-labelledby` on the box, the description from `aria-describedby`, so
 * a screen reader reads one and then the other instead of one run-on sentence.
 *
 * The mark is drawn rather than an icon, and it is the right mark for the state:
 * a tick, or a dash for `indeterminate` — a select-all with only some rows
 * picked.
 */
export function Checkbox({
  label,
  description,
  destructive,
  className,
  id,
  checked: checkedProp,
  defaultChecked,
  indeterminate = false,
  onCheckedChange,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const boxId = id ?? generatedId;
  const labelId = label ? `${boxId}-label` : undefined;
  const descriptionId = description ? `${boxId}-description` : undefined;
  const reduce = useReducedMotion();

  // The mark is drawn from the same value Base UI holds. A controlled checkbox
  // knows it from the prop; an uncontrolled one only knows it from what it
  // reported, so a mirror is kept for that case — without it a `defaultChecked`
  // box would render empty while Base UI considered it ticked.
  const controlled = checkedProp !== undefined;
  const [uncontrolled, setUncontrolled] = useState(Boolean(defaultChecked));
  const on = controlled ? Boolean(checkedProp) : uncontrolled;

  const box = (
    <CheckboxPrimitive.Root
      id={boxId}
      data-slot="checkbox"
      checked={checkedProp}
      defaultChecked={defaultChecked}
      indeterminate={indeterminate}
      aria-labelledby={labelId ?? props["aria-labelledby"]}
      aria-describedby={
        [props["aria-describedby"], descriptionId].filter(Boolean).join(" ") || undefined
      }
      onCheckedChange={(next, details) => {
        if (!controlled) setUncontrolled(next);
        onCheckedChange?.(next, details);
      }}
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-sm border",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "disabled:pointer-events-none",
        destructive
          ? "border-destructive bg-card well data-[checked]:border-transparent data-[checked]:bg-button-danger"
          : "border-control-border bg-card well data-[checked]:border-transparent data-[checked]:bg-button-primary",
        // `indeterminate` is its own state on the root, and the fill only comes
        // from `data-checked`, so it needs the same treatment spelled out.
        "data-[indeterminate]:border-transparent",
        destructive
          ? "data-[indeterminate]:bg-button-danger"
          : "data-[indeterminate]:bg-button-primary",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        // `keepMounted` is what makes the exit possible. Base UI otherwise
        // unmounts the indicator the moment the box empties, taking the mark
        // with it before Motion can animate it away — and remounting the whole
        // subtree on every check, which resets `AnimatePresence` and makes it
        // treat each entrance as a first render, so nothing animates at all.
        keepMounted
        className={cn(
          "grid place-items-center",
          destructive ? "text-destructive-foreground" : "text-primary-foreground",
        )}
      >
        {/* `initial={false}` is now correct rather than a bug: the presence
            group outlives the toggle, so the only "first render" it skips is the
            page load — a box that arrives already ticked must not draw itself
            at paint. */}
        <AnimatePresence initial={false} mode="wait">
          {on || indeterminate ? (
            <motion.svg
              // Keyed on the mark, so tick and dash swap through an exit rather
              // than jumping from one path to the other.
              key={indeterminate ? "dash" : "check"}
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-3"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: "blur(3px)" }}
              transition={
                reduce
                  ? { duration: duration.fast }
                  : { duration: duration.fast, ease: ease.entrance }
              }
            >
              <motion.path
                d={indeterminate ? DASH : CHECK}
                initial={reduce ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { duration: duration.standard, ease: ease.standard, delay: 0.04 }
                }
              />
            </motion.svg>
          ) : null}
        </AnimatePresence>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );

  if (!label && !description) return box;

  return (
    <span
      className={cn(
        "inline-flex gap-2.5",
        description ? "items-start" : "items-center",
        props.disabled && "opacity-50",
      )}
    >
      {box}
      <label
        htmlFor={boxId}
        className={cn(
          "flex min-w-0 flex-col gap-0.5 select-none",
          props.disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
      >
        {label ? (
          <span id={labelId} className="text-body-2-regular text-foreground">
            {label}
          </span>
        ) : null}
        {description ? (
          <span id={descriptionId} className="text-caption-1-regular text-muted-foreground">
            {description}
          </span>
        ) : null}
      </label>
    </span>
  );
}
