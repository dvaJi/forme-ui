"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { LayoutGroup, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";

export type RadioGroupProps = ComponentProps<typeof RadioGroupPrimitive>;

/**
 * The group, which owns the value and the keyboard roving focus.
 *
 * `LayoutGroup` is not decoration: it scopes the selected dot's `layoutId`, so
 * two groups on one page each animate their own dot instead of handing it back
 * and forth. It renders no element — only the context the two motion dots need
 * to recognise each other as one travelling mark.
 */
export function RadioGroup({ className, ...props }: RadioGroupProps) {
  const id = useId();

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={id}>
        <RadioGroupPrimitive
          data-slot="radio-group"
          className={cn("flex flex-col gap-2.5", className)}
          {...props}
        />
      </LayoutGroup>
    </MotionConfig>
  );
}

export interface RadioProps extends ComponentProps<typeof RadioPrimitive.Root> {
  /** The visible label, rendered beside the control and part of the click target. */
  label?: ReactNode;
  /**
   * Supporting text under the label. Announced as the description rather than as
   * part of the name, so the control is still "Daily digest" and not that plus
   * the sentence explaining it.
   */
  description?: ReactNode;
}

/**
 * The one shared `layoutId` inside a group. Every selected dot joins it, so
 * Motion sees the same element in a new place and travels between the two rather
 * than one dot vanishing as another appears.
 */
const DOT = "radio-dot";

/**
 * One option, with its label.
 *
 * **The dot is the group's, not the option's.** `layoutId` is what makes the
 * selection read as a thing that moved: Motion measures where the dot was and
 * springs it to where it now is, so a pick from "Daily digest" to "Weekly" shows
 * one dot crossing the gap. That is only possible because Base UI unmounts the
 * indicator of an unselected option — exactly one dot exists at a time, so there
 * is never a question of which one leads.
 *
 * **The label is a real `<label>`, and that is what makes clicking it work.**
 * Base UI renders a `<span role="radio">` for the control and a hidden
 * `<input type="radio">` beside it, and the input carries the id. The label is a
 * sibling pointing at that id — a native activation path — rather than a wrapper,
 * which would forward a click the control had already handled and pick twice.
 *
 * **The name and the description stay apart.** The name comes from
 * `aria-labelledby` on the control, the description from `aria-describedby`, so a
 * screen reader reads one and then the other instead of one run-on sentence.
 *
 * `data-disabled`, not `disabled:`. The control is a span, and `disabled:` is a
 * form-control pseudo-class that never matches it — which is how a disabled
 * option ends up looking and behaving enabled.
 */
export function Radio({ label, description, className, id, ...props }: RadioProps) {
  const generatedId = useId();
  const radioId = id ?? generatedId;
  const labelId = label ? `${radioId}-label` : undefined;
  const descriptionId = description ? `${radioId}-description` : undefined;
  const reduce = useReducedMotion();

  const describedBy =
    [props["aria-describedby"], descriptionId].filter(Boolean).join(" ") || undefined;

  const control = (
    <RadioPrimitive.Root
      id={radioId}
      data-slot="radio"
      aria-labelledby={labelId ?? props["aria-labelledby"]}
      aria-describedby={describedBy}
      // `render` rather than `asChild`: Base UI merges its props onto the moving
      // element, so the data attributes and the press spring share one node.
      render={
        <motion.span whileTap={reduce ? undefined : { scale: 0.92 }} transition={spring.snappy} />
      }
      className={cn(
        "relative grid size-4 shrink-0 place-items-center rounded-full border bg-card well",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        // No `pointer-events-none` here: `not-allowed` is a cursor, and an element
        // that takes no pointer events cannot show one. Base UI already refuses
        // the pick, so the ring stays hoverable and simply never answers.
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        // The ring turns primary on the frame it is picked; only the dot travels.
        "border-control-border data-[unchecked]:hover:border-muted-foreground data-[checked]:border-primary",
        // Hover would otherwise still light the ring of an option that cannot be
        // chosen.
        "data-[disabled]:hover:border-control-border",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        render={
          <motion.span
            layoutId={DOT}
            transition={spring.snappy}
            className="size-1.5 rounded-full bg-primary"
          />
        }
      />
    </RadioPrimitive.Root>
  );

  if (!label && !description) return control;

  return (
    <span
      className={cn(
        "inline-flex gap-2.5",
        description ? "items-start" : "items-center",
        // Dimming the row would compound with the ring's own half-opacity and
        // land at a quarter. The text recedes on its own instead, so an option is
        // unavailable as a whole and still legible.
        props.disabled && "cursor-not-allowed",
      )}
    >
      {control}
      <label
        htmlFor={radioId}
        className={cn(
          "flex min-w-0 flex-col gap-0.5 select-none",
          props.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        )}
      >
        {label ? (
          <span
            id={labelId}
            className={cn(
              "text-body-2-regular text-foreground",
              // The control is 16px; a described option starts its label on the
              // same line as the ring rather than floating below it.
              description && "leading-4",
            )}
          >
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
