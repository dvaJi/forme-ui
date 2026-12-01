"use client";

import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { useId, useMemo, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/cn";
import { NumberFlow } from "../number-flow/number-flow";

export interface SliderMark {
  value: number;
  /** Printed under the track, and pressable: it moves the nearest thumb there. */
  label?: string;
}

export interface SliderProps extends Omit<
  ComponentProps<typeof SliderPrimitive.Root>,
  "children" | "label"
> {
  /** Visible label, wired to every thumb. */
  label?: ReactNode;
  /** Shows the formatted value beside the label. On by default when there is a label. */
  showValue?: boolean;
  /** Names each thumb of a range for a screen reader: `["Minimum price", "Maximum price"]`. */
  thumbLabels?: readonly string[];
  /**
   * Ticks on the track. A bare number draws a tick; an object with a `label` also
   * prints it under the track and makes it a shortcut to that value.
   */
  marks?: readonly (number | SliderMark)[];
  /**
   * Content beside the track — a speaker icon, a mute button.
   */
  start?: ReactNode;
  /** Content on the other side of the track. */
  end?: ReactNode;
  /**
   * Formats the readout, the thumb bubble and what a screen reader announces.
   *
   * Needed because `format` (`Intl.NumberFormatOptions`) cannot express the
   * commonest case: `style: "percent"` multiplies by 100, so a slider whose
   * values are already 0–100 reads "6,000%". This receives the raw value and
   * returns the string to show.
   */
  formatValue?: (value: number) => string;
}

function toArray(value: number | readonly number[] | undefined, min: number): number[] {
  if (Array.isArray(value)) return [...(value as number[])];
  if (typeof value === "number") return [value];
  return [min];
}

/**
 * A value, or a range, on a track.
 *
 * **The primitive does the moving; this does the looking.** Base UI owns the
 * pointer maths, the keyboard map (arrows, Page Up and Down, Home and End, Shift
 * for a coarse step), thumb collisions on a range, and the hidden `<input>` that
 * submits with a form. Rewriting that would be a worse version of a solved
 * problem, and the parts that are easy to get wrong — two range thumbs crossing,
 * a press on the track deciding which thumb it meant — are the ones it already
 * solved.
 *
 * What is left is the surface: a sunken track with the accent filling the chosen
 * span, ticks that go pale once the fill passes over them, a thumb that lifts
 * when grabbed, a value bubble over the thumb being used, and a readout whose
 * digits roll like an odometer — so a drag of one step moves one digit instead
 * of repainting the whole number.
 *
 * **The thumbs are inset by their own radius.** Base UI positions a thumb at a
 * percentage of its track, and at 0% a centred thumb hangs half its width
 * outside the row. `thumbAlignment="edge"` is the prop that accounts for it, so
 * the control needs no horizontal padding of its own. The bubble above each
 * thumb follows it.
 */
export function Slider({
  label,
  showValue = true,
  thumbLabels,
  marks = [],
  start,
  end,
  formatValue,
  className,
  defaultValue,
  value,
  onValueChange,
  ...props
}: SliderProps) {
  const labelId = useId();
  const min = props.min ?? 0;
  const max = props.max ?? 100;

  // The values as text, for the readout and the bubble. `format` is Intl
  // options; `formatValue` overrides it because percent, clock and multiplier
  // labels cannot be expressed as Intl options on a raw 0–100 value.
  const numberFormat = props.format;
  const formatter = useMemo(() => new Intl.NumberFormat(undefined, numberFormat), [numberFormat]);
  const display = (entry: number) => (formatValue ? formatValue(entry) : formatter.format(entry));

  // Mirrors the value so the readout can render for an uncontrolled slider too.
  // The primitive still owns the state; this only listens.
  const [mirrored, setMirrored] = useState<number[]>(() => toArray(value ?? defaultValue, min));
  const initialValues = useMemo(
    () => toArray(value ?? defaultValue, min),
    [defaultValue, min, value],
  );
  const values =
    value === undefined ? (mirrored.length ? mirrored : initialValues) : toArray(value, min);
  const range = values.length > 1;

  // True while a pointer drag is moving the value. Base UI's `data-dragging`
  // cannot tell a drag from a press on the track (it is set on pointerdown), so
  // the reason on each change decides: a drag follows the pointer instantly, and
  // anything else (a track press, a mark, a key) glides there.
  const [following, setFollowing] = useState(false);
  const glide = following
    ? "transition-none"
    : "duration-standard ease-standard motion-reduce:transition-none";

  const listed: SliderMark[] = marks.map((mark) =>
    typeof mark === "number" ? { value: mark } : mark,
  );
  // A tick at either limit is skipped: the rounded end of the track already
  // marks it, and a dot there sits half-clipped against the edge.
  const ticks = listed.filter(
    (mark) => mark.label === undefined && mark.value > min && mark.value < max,
  );
  const labelled = listed.filter((mark) => mark.label !== undefined);

  const percent = (at: number) => ((at - min) / (max - min || 1)) * 100;

  const root = useRef<HTMLDivElement>(null);

  /**
   * Pressing a mark's label moves a thumb there.
   *
   * **It drives Base UI's own input, not `onValueChange`.** The primitive has no
   * imperative setter, and `onValueChange` only *reports* — the state change
   * happens inside its own handler, which also fires `onValueCommitted` and
   * marks the field dirty. Writing to the hidden `<input type="range">` that
   * each thumb renders and dispatching `input` on it is the path the primitive
   * already listens to, so it works for controlled and uncontrolled sliders
   * alike and commits exactly as a drag would.
   *
   * On a range, the nearer thumb takes the value: the midpoint decides. A label
   * inside the gap is refused by `minStepsBetweenValues`, which is the same rule
   * a drag obeys, so a press can never invert the pair.
   */
  function selectMark(mark: number) {
    if (props.disabled) return;
    const inputs = root.current?.querySelectorAll<HTMLInputElement>('input[type="range"]');
    if (!inputs?.length) return;

    const target = !range ? 0 : mark <= values[0]! + (values[1]! - values[0]!) / 2 ? 0 : 1;
    const input = inputs[target];
    if (!input) return;

    // The native setter, so React's own value tracking sees the change and the
    // dispatched event is not swallowed as a no-op.
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(input, String(mark));
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  return (
    <SliderPrimitive.Root
      ref={root}
      data-slot="slider"
      thumbAlignment="edge"
      thumbCollisionBehavior="none"
      aria-labelledby={label ? labelId : undefined}
      defaultValue={defaultValue}
      value={value}
      onValueChange={(next, details) => {
        // The mirror is only read when uncontrolled; a controlled slider re-renders
        // from `value` anyway, so a second state update would be wasted work.
        if (value === undefined) setMirrored(toArray(next, min));
        setFollowing(details.reason === "drag");
        // Forwarded untouched: the caller may be a form field that needs the
        // reason and the cancel path on the second argument.
        onValueChange?.(next, details);
      }}
      className={cn("grid w-full min-w-0 gap-2", className)}
      {...props}
    >
      {label ? (
        <div className="flex items-baseline justify-between gap-4">
          <span id={labelId} className="min-w-0 truncate text-body-medium text-foreground">
            {label}
          </span>
          {showValue ? (
            // Decorative: each thumb already announces its formatted value, so a
            // second live region here would say everything twice.
            <span
              aria-hidden
              className="flex shrink-0 items-baseline gap-1 text-body-2-regular text-muted-foreground tabular-nums"
            >
              <NumberFlow value={values[0]!} text={display(values[0]!)} duration={240} />
              {range ? (
                <>
                  <span className="px-0.5">–</span>
                  <NumberFlow value={values[1]!} text={display(values[1]!)} duration={240} />
                </>
              ) : null}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center">
        {start ? <div className="col-start-1 me-3 flex shrink-0">{start}</div> : null}

        <SliderPrimitive.Control
          className={cn(
            // Pinned to the middle column. Without this the control lands in the
            // first `auto` column whenever there is no `start`, and an `auto`
            // column sized from an absolutely positioned track is zero wide.
            "group/control relative col-start-2 h-6 cursor-pointer touch-pan-y select-none",
            "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          )}
        >
          <SliderPrimitive.Track className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-muted well">
            {/* Base UI moves the fill through `inset-inline-start` and `width`, so a
                transition on those glides it between values instead of jumping. */}
            <SliderPrimitive.Indicator
              className={cn(
                "absolute inset-y-0 rounded-full bg-primary",
                "transition-[inset-inline-start,left,width]",
                glide,
              )}
            />

            {/*
              One tick per mark, coloured by whether the fill has reached it.

              The obvious version — dim ticks on the track, the same ticks again
              inside the fill — is wrong, and visibly so: the fill is only as wide
              as the value, so a tick at `left: 50%` inside it lands at 50% of the
              *fill*, not of the track. Every tick past the thumb piled up against
              its leading edge. A tick is either covered or it is not, so one
              element that swaps colour is both simpler and correct; the cost is
              that a tick the edge is cutting through flips at the centre rather
              than showing half and half, which is the finer reading anyway.
            */}
            {ticks.map((mark) => {
              const at = percent(mark.value);
              const covered = range
                ? at >= percent(values[0]!) && at <= percent(values[values.length - 1]!)
                : at <= percent(values[0]!);
              return (
                <span
                  key={mark.value}
                  aria-hidden
                  className={cn(
                    "absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full",
                    covered ? "bg-primary-foreground/70" : "bg-foreground/25",
                  )}
                  style={{ left: `${at}%` }}
                />
              );
            })}
          </SliderPrimitive.Track>

          {values.map((entry, index) => (
            <SliderPrimitive.Thumb
              key={index}
              index={range ? index : undefined}
              getAriaLabel={thumbLabels ? (thumb) => thumbLabels[thumb] ?? "" : undefined}
              // The same string the bubble shows, so a screen reader never
              // announces a different number from the one on screen.
              getAriaValueText={(_formatted, raw) => display(raw)}
              className={cn(
                "group/thumb size-4.5 rounded-full outline-none data-[disabled]:pointer-events-none",
                // Glides with the fill: same properties, same timing, so the two
                // never drift apart mid-move.
                "transition-[inset-inline-start,left]",
                glide,
              )}
            >
              {/* Inside the thumb on purpose: this is the anchor the bubble
                  follows, and nesting is what lets the bubble show for the thumb
                  in use rather than for the whole row. */}
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 -translate-x-1/2"
              >
                <span
                  className={cn(
                    "block scale-95 rounded-md border border-border bg-card px-1.5 py-0.5 text-caption-2-semibold text-foreground opacity-0 shadow-overlay tabular-nums",
                    "transition-[opacity,scale] duration-fast ease-standard",
                    "group-hover/thumb:scale-100 group-hover/thumb:opacity-100",
                    "group-focus-within/thumb:scale-100 group-focus-within/thumb:opacity-100",
                    "group-data-[dragging]/thumb:scale-100 group-data-[dragging]/thumb:opacity-100",
                  )}
                >
                  {display(entry)}
                </span>
              </span>
              {/* The visible thumb, separate from the positioned element so the
                  bubble can anchor to the centre without being scaled. */}
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 rounded-full bg-accent-foreground shadow-xs ring-1 ring-line",
                  "transition-[scale,box-shadow] duration-fast ease-standard",
                  // Hover and drag lift this thumb only. A control-wide hover
                  // would scale all of them, which on a range reads as both
                  // being dragged at once.
                  "group-hover/thumb:scale-110",
                  "group-data-[dragging]/thumb:scale-110",
                  "group-has-[:focus-visible]/thumb:ring-4 group-has-[:focus-visible]/thumb:ring-brand-subtle",
                )}
              />
            </SliderPrimitive.Thumb>
          ))}
        </SliderPrimitive.Control>

        {end ? <div className="col-start-3 ms-3 flex shrink-0">{end}</div> : null}

        {labelled.length > 0 ? (
          // Aligned to the track rather than the row, and inset to match: the
          // thumb travels between the track's two ends, so a mark at either
          // limit has to sit over a thumb rather than over the row's edge.
          <div className="relative col-start-2 row-start-2 mt-1 h-4 text-caption-2-regular tabular-nums">
            {labelled.map((mark) => {
              const selected = values.some((entry) => Math.abs(entry - mark.value) < 1e-9);
              return (
                <button
                  key={mark.value}
                  type="button"
                  disabled={props.disabled}
                  aria-pressed={selected}
                  onClick={() => selectMark(mark.value)}
                  // A label at a limit keeps its outer edge inside the row instead
                  // of hanging its text over the boundary.
                  className={cn(
                    "absolute top-0 -translate-x-1/2 cursor-pointer whitespace-nowrap rounded-sm px-0.5 tabular-nums",
                    "hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    selected ? "text-brand-strong" : "text-muted-foreground",
                    "disabled:cursor-not-allowed disabled:hover:text-muted-foreground",
                  )}
                  style={{
                    left: `${percent(mark.value)}%`,
                    // Anchored so the first and last labels pull inward rather
                    // than overflow: `0%` would centre half its text outside.
                    ...(mark.value === min
                      ? { transform: "none", left: 0 }
                      : mark.value === max
                        ? { transform: "translateX(-100%)", left: "100%" }
                        : null),
                  }}
                >
                  {mark.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </SliderPrimitive.Root>
  );
}
