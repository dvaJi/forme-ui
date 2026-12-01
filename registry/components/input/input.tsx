"use client";

import { AnimatePresence, MotionConfig, animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "../../lib/cn";
import { duration, ease, spring } from "../../lib/motion";

export type InputSize = "md" | "lg";

export interface InputProps extends Omit<ComponentPropsWithRef<"input">, "size"> {
  /**
   * Visible label. Required rather than optional: an unlabelled field is a
   * mystery to anyone using a screen reader, and a placeholder is not a label.
   */
  label: string;
  /** Help text under the field. Replaced by `error`, or by a `success` string. */
  description?: ReactNode;
  /** Marks the field invalid: the message is announced and the field shakes once. */
  error?: string;
  /** Marks the value accepted and draws a check. A string is shown as the message. */
  success?: boolean | string;
  /**
   * Sits inside the field before the text. Decorative and unclickable, so it is
   * hidden from assistive technology; use `trailing` for anything a person has
   * to reach.
   */
  leading?: ReactNode;
  /**
   * Sits inside the field after the text. Buttons are allowed, and get a target
   * the height of the field less its padding rather than whatever size their
   * icon happens to be.
   */
  trailing?: ReactNode;
  /**
   * Holds one message line when there is no message, so an error arriving on
   * submit moves nothing below the field. The reveal then fades rather than
   * growing, because the space is already there.
   */
  reserveMessage?: boolean;
  size?: InputSize;
}

/**
 * Sizes carry a composite type step rather than a loose font-size.
 *
 * `lg` was `text-body-regular`, an arbitrary value with no line-height of its own
 * — it inherited one from the browser default rather than from the scale, which is
 * how a field ends up taller than the button beside it. The scale's `body-2`
 * step is the honest way to ask for "one notch under body".
 */
const controls = {
  md: "h-9 px-3 text-body-regular",
  lg: "h-11 px-3.5 text-body-2-regular",
} satisfies Record<InputSize, string>;

/**
 * End padding, from what actually sits over there: the slot is inset 6px, a
 * check is 16px and a button is 28px (32 at `lg`), with 6px between them. Each
 * case keeps a couple of pixels of slack — a caret that stops under an icon is
 * the failure this prevents.
 */
const padding = {
  md: { trailing: "pe-9", success: "pe-6", both: "pe-16" },
  lg: { trailing: "pe-10", success: "pe-6", both: "pe-18" },
} satisfies Record<InputSize, Record<"trailing" | "success" | "both", string>>;

const buttonTarget = {
  md: "[&_button]:size-7",
  lg: "[&_button]:size-8",
} satisfies Record<InputSize, string>;

const adornment = "absolute top-1/2 -translate-y-1/2 text-muted-foreground [&_svg]:size-4";

export function Input({
  label,
  description,
  error,
  success,
  leading,
  trailing,
  reserveMessage = false,
  size = "md",
  className,
  id,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const reduce = useReducedMotion();

  // One message slot, three sources. The error wins because it is the thing to
  // act on; failing that a success string says what went right; otherwise the
  // help text, which is still true.
  const message = error ?? (typeof success === "string" ? success : undefined) ?? description;

  const field = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  // A rejected field flinches once, so the eye is pulled to the message even if
  // it was already looking at the label. Imperative rather than declarative: a
  // keyframe sequence has to replay when the same error comes back, and the
  // input must not remount under the caret to make that happen.
  //
  // The first run is the mount, and a field that arrives already invalid — a
  // server response re-rendering the form with its error — should not flinch at
  // paint, when nobody has done anything yet.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (!error || !field.current || reduce) return;
    animate(field.current, { x: [0, -6, 5, -3, 2, 0] } as const, {
      duration: duration.enter,
      ease: ease.standard,
    });
  }, [error, reduce]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-body-medium">
          {label}
        </label>

        <div ref={field} className="relative flex items-center">
          {leading ? (
            <span aria-hidden="true" className={cn(adornment, "pointer-events-none start-2.5")}>
              {leading}
            </span>
          ) : null}

          <input
            id={inputId}
            data-slot="input"
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? messageId : undefined}
            className={cn(
              "w-full rounded-md border border-control-border bg-card well text-foreground placeholder:text-text-disabled hover:border-control-border-hover focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
              controls[size],
              leading && "ps-9",
              trailing && success
                ? padding[size].both
                : trailing
                  ? padding[size].trailing
                  : success
                    ? padding[size].success
                    : undefined,
              className,
            )}
            {...props}
          />

          {success || trailing ? (
            // One end slot, so a check and a button never land on top of each
            // other: the check reports the value, the button acts on it.
            //
            // Icons are sized here rather than left to the caller. A glyph
            // arrives at whatever size its library ships — lucide's is 24px —
            // and a 24px icon in a 36px field reads as an illustration instead
            // of a control.
            <span
              className={cn(
                "absolute inset-y-0 end-0 flex items-center gap-1.5 pe-2 [&_button]:grid [&_button]:place-items-center [&_button]:rounded-sm [&_button]:text-muted-foreground hover:[&_button]:text-foreground [&_svg]:size-4",
                buttonTarget[size],
              )}
            >
              <AnimatePresence initial={false}>
                {success ? (
                  <motion.svg
                    key="success"
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                    className="size-4 shrink-0 text-success"
                    // Entrances condense: it arrives from just under full size
                    // with a blur, never from nothing.
                    initial={
                      reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7, filter: "blur(2px)" }
                    }
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0 }}
                    transition={{
                      scale: spring.snappy,
                      opacity: { duration: duration.fast },
                      filter: { duration: duration.fast },
                    }}
                  >
                    <motion.path
                      d="m3.5 8.5 3 3 6-7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={reduce ? { pathLength: 1 } : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: duration.standard, ease: ease.standard }}
                    />
                  </motion.svg>
                ) : null}
              </AnimatePresence>
              {trailing}
            </span>
          ) : null}
        </div>

        {/* Reserve the line up front and the reveal only fades; without that,
            the message opens its own height so what is below slides down
            instead of jumping.

            `empty:hidden` is what keeps an unused slot from adding a gap: a
            `display: none` flex child takes no space, while `AnimatePresence`
            keeps the message mounted through its exit, so the gap is still
            there for the frame it collapses. */}
        <div className={reserveMessage ? "min-h-4" : "overflow-hidden empty:hidden"}>
          <AnimatePresence initial={false}>
            {message ? (
              <motion.p
                key="message"
                id={messageId}
                role={error ? "alert" : undefined}
                aria-live={error ? undefined : "polite"}
                className={cn(
                  "text-caption-1-regular",
                  error
                    ? "text-destructive"
                    : success
                      ? "text-success-strong"
                      : "text-muted-foreground",
                )}
                initial={reduce || reserveMessage ? { opacity: 0 } : { height: 0, opacity: 0 }}
                animate={reduce || reserveMessage ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                exit={{
                  opacity: 0,
                  transition: { duration: duration.fast, ease: ease.exit },
                  ...(reduce || reserveMessage ? {} : { height: 0 }),
                }}
                transition={
                  reduce || reserveMessage
                    ? { duration: duration.fast }
                    : { height: spring.gentle, opacity: { duration: duration.fast } }
                }
              >
                {message}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}

export default Input;
