"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

export type SwitchRootProps = ComponentProps<typeof SwitchPrimitive.Root>;

export interface SwitchProps extends Omit<SwitchRootProps, "children"> {
  /** The visible label. Rendered beside the switch and part of the click target. */
  label?: React.ReactNode;
}

/**
 * A spring with mass rather than a bounce.
 *
 * A switch is flipped deliberately, not in a run, so the thumb is allowed to
 * have weight. High stiffness with high damping settles it firmly and without
 * overshoot: a lighter spring would wobble, which reads as indecision rather
 * than as momentum.
 */
const thumbSpring = { type: "spring", stiffness: 800, damping: 80, mass: 4 } as const;

/**
 * How far the thumb travels, from the track it sits in.
 *
 * `w-11` (44px) less the 1px border on each side, less `p-0.5` (2px) on each
 * side, leaves a 38px cavity. The thumb is 18px, so it has 20px to move. Spelled
 * out because the number is load-bearing: it is the difference between the thumb
 * resting inside the track and climbing over its end.
 */
const TRAVEL = 20;

/**
 * A switch, with its label.
 *
 * **The track is sized to hold the thumb, not to show a state.** `h-6 w-11` with
 * `p-0.5` gives an 18px thumb 20px of travel, so both ends read as two places.
 * The surrounding row sets the height; the switch matches a control, not a badge.
 *
 * **The label is a real `<label>`, and that is what makes clicking it work.**
 * Base UI renders a hidden `<input type="checkbox">` and gives it the `id`, so
 * `htmlFor` is a native activation path: clicking the text clicks the input. The
 * visible box is a `<span role="switch">`, named with `aria-labelledby` because
 * that is the element carrying the role.
 *
 * **`data-disabled`, not `disabled:`.** The box is a span, and `disabled:` is a
 * form-control pseudo-class, so it never matches — which is exactly how a
 * disabled switch ends up looking enabled. Every disabled treatment here reads
 * `data-[disabled]`.
 *
 * **The thumb is Motion's, and it owns its own transform.** One spring drives
 * both the travel and the press stretch, so an interrupted flip retargets from
 * where the thumb actually is rather than restarting from the far end. The two
 * are on the same element deliberately: they are the same motion, and splitting
 * them across a wrapper would let one finish while the other was still moving.
 *
 * The travel is read from `on`, which is the value Base UI is holding — the prop
 * when controlled, and a mirror of what it reported when not, because an
 * uncontrolled switch would otherwise leave the thumb behind while the track
 * changed colour.
 */
export function Switch({
  label,
  className,
  id,
  disabled,
  checked: checkedProp,
  defaultChecked,
  onCheckedChange,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  ...props
}: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const labelId = `${switchId}-label`;
  const reduce = useReducedMotion();
  const [pressed, setPressed] = useState(false);

  const controlled = checkedProp !== undefined;
  const [uncontrolled, setUncontrolled] = useState(Boolean(defaultChecked));
  const on = controlled ? Boolean(checkedProp) : uncontrolled;

  // Pointer feedback, so it is off under reduced motion and off when the control
  // cannot be pressed at all.
  const squish = pressed && !reduce && !disabled;

  const control = (
    <SwitchPrimitive.Root
      id={switchId}
      data-slot="switch"
      disabled={disabled}
      checked={checkedProp}
      defaultChecked={defaultChecked}
      onCheckedChange={(next, details) => {
        if (!controlled) setUncontrolled(next);
        onCheckedChange?.(next, details);
      }}
      aria-labelledby={label ? labelId : props["aria-labelledby"]}
      onPointerDown={(event) => {
        setPressed(true);
        onPointerDown?.(event);
      }}
      onPointerUp={(event) => {
        setPressed(false);
        onPointerUp?.(event);
      }}
      onPointerLeave={(event) => {
        setPressed(false);
        onPointerLeave?.(event);
      }}
      className={cn(
        "group relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-control-border bg-muted p-0.5 well",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        // The on-state wears the mark recipe and flips on the frame it is
        // clicked. Only the thumb travels.
        "data-[checked]:border-transparent data-[checked]:bg-button-primary",
        className,
      )}
      {...props}
    >
      {/* `render` rather than `asChild`: Base UI merges its thumb props onto this
          element, so the data attributes and the ref land on the animated node
          and the transform has a single owner. */}
      <SwitchPrimitive.Thumb
        render={
          <motion.span
            data-slot="switch-thumb"
            className={cn(
              "block size-4.5 rounded-full shadow-xs ring-1 ring-line",
              "bg-popover data-[checked]:bg-primary-foreground data-[checked]:ring-transparent",
            )}
            initial={false}
            animate={{ x: on ? TRAVEL : 0, scaleX: squish ? 1.25 : 1 }}
            // Anchored at the end it is leaving, so the stretch reaches toward
            // the far side instead of growing in place.
            style={{ originX: on ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : thumbSpring}
          />
        }
      />
    </SwitchPrimitive.Root>
  );

  if (!label) return control;

  return (
    <MotionConfig reducedMotion="user">
      <span className="inline-flex items-center gap-3">
        {control}
        <label
          id={labelId}
          htmlFor={switchId}
          className={cn(
            "text-body-2-regular select-none",
            disabled
              ? "cursor-not-allowed text-muted-foreground"
              : "cursor-pointer text-foreground",
          )}
        >
          {label}
        </label>
      </span>
    </MotionConfig>
  );
}
