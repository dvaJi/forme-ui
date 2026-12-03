"use client";

import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import type { AnimationPlaybackControls, Variants } from "motion/react";
import type { MouseEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { cn } from "../../lib/cn";
import { duration, ease, spring } from "../../lib/motion";
import { Button } from "../button/button";
import type { ButtonProps } from "../button/button";

export type ActionSwapAnimation = "blur" | "roll" | "cascade";

export interface ActionSwapItem {
  /** Unique id; what `value` and `onValueChange` speak in. */
  id: string;
  /** The label while this item is shown. Also the accessible name when `iconOnly`. */
  label: string;
  /** An icon shown before the label while this item is shown. */
  icon?: ReactNode;
  /** An accessible name that says more than the label, such as "Copy link to clipboard". */
  ariaLabel?: string;
}

export interface ActionSwapProps extends Omit<
  ButtonProps,
  "children" | "leadingIcon" | "trailingIcon" | "asChild" | "loading"
> {
  /** The states the button steps through. */
  items: readonly ActionSwapItem[];
  /** The id of the item shown, for controlled use. */
  value?: string;
  /** The item shown at first, when uncontrolled. Defaults to the first. */
  defaultValue?: string;
  /** Called with the next item when a press advances the button. */
  onValueChange?: (value: string, item: ActionSwapItem) => void;
  /** How the old label and icon leave and the new ones arrive. */
  animation?: ActionSwapAnimation;
  /** Each press advances to the next item, wrapping at the end. Turn off to drive `value` yourself. */
  cycle?: boolean;
}

/**
 * A button whose label and icon swap when it is pressed: Copy to Copied, Follow
 * to Following, Play to Pause.
 *
 * It is Forme's `Button` — every variant and size, the same focus ring and
 * disabled rule — with the contents swapped by `ActionSwapText` and
 * `ActionSwapIcon`. The width follows the new label on a spring, so the
 * buttons beside it slide over rather than jump.
 *
 * Uncontrolled, each press steps to the next item. For a state that reverts on
 * its own (Copied going back to Copy), control `value` and set it back.
 */
export function ActionSwap({
  items,
  value,
  defaultValue,
  onValueChange,
  animation = "blur",
  cycle = true,
  variant = "secondary",
  size = "medium",
  iconOnly = false,
  onClick,
  disabled,
  "aria-label": ariaLabel,
  ...props
}: ActionSwapProps) {
  const [ownValue, setOwnValue] = useState(defaultValue ?? items[0]?.id);
  const current = value ?? ownValue;
  const index = Math.max(
    0,
    items.findIndex((item) => item.id === current),
  );
  const item = items[index];
  if (!item) return null;

  const hasIcon = items.some((entry) => entry.icon);

  function onPress(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (event.defaultPrevented || !cycle) return;
    const next = items[(index + 1) % items.length];
    if (!next || next.id === item?.id) return;
    if (value === undefined) setOwnValue(next.id);
    onValueChange?.(next.id, next);
  }

  return (
    <Button
      variant={variant}
      size={size}
      iconOnly={iconOnly}
      disabled={disabled}
      aria-label={ariaLabel ?? item.ariaLabel ?? (iconOnly ? item.label : undefined)}
      onClick={onPress}
      // The icon goes in Button's own slot, so Button sizes it per step and
      // still renders it when `iconOnly` drops the label.
      leadingIcon={
        hasIcon ? (
          <ActionSwapIcon value={item.id} animation={animation}>
            {item.icon}
          </ActionSwapIcon>
        ) : undefined
      }
      {...props}
    >
      {iconOnly ? null : (
        <ActionSwapText value={item.id} animation={animation}>
          {item.label}
        </ActionSwapText>
      )}
    </Button>
  );
}

export interface ActionSwapTextProps {
  /** Identifies the text shown. A new value plays the swap, even when the text is the same. */
  value: string;
  /** Plain text. It stays on one line. */
  children: string;
  /** How the old text leaves and the new text arrives. */
  animation?: ActionSwapAnimation;
  className?: string;
}

const blurred = "blur(3px)";
/** Seconds between letters in a cascade, in reading order. */
const STAGGER = 0.025;
/** At most this many letters wait their turn, so a long label never trails. */
const STAGGER_CAP = 8;

// The arriving layer is a spring, so a second press mid-swap bends it toward
// the new target instead of restarting it. The leaving layer is quicker, as
// every exit is, but overlaps the arrival so the two read as one change.
const exit = { duration: duration.fast, ease: ease.exit };

const textVariants: Record<"blur" | "roll", Variants> = {
  blur: {
    initial: { opacity: 0, scale: 0.92, filter: blurred },
    animate: { opacity: 1, scale: 1, filter: "blur(0px)", transition: spring.snappy },
    exit: { opacity: 0, scale: 0.96, filter: blurred, transition: exit },
  },
  roll: {
    initial: { opacity: 0, y: "90%", filter: blurred },
    animate: { opacity: 1, y: "0%", filter: "blur(0px)", transition: spring.snappy },
    exit: { opacity: 0, y: "-90%", filter: blurred, transition: exit },
  },
};

const letterVariants: Variants = {
  initial: { opacity: 0, y: "100%", filter: blurred },
  animate: (delay: number) => ({
    opacity: 1,
    y: "0%",
    filter: "blur(0px)",
    transition: { ...spring.snappy, delay },
  }),
  // Leaving letters go at half the stagger, so the old label clears quickly.
  exit: (delay: number) => ({
    opacity: 0,
    y: "-100%",
    filter: blurred,
    transition: { ...exit, delay: delay / 2 },
  }),
};

const iconVariants: Record<"blur" | "roll", Variants> = {
  blur: {
    initial: { opacity: 0, scale: 0.25, filter: blurred },
    animate: { opacity: 1, scale: 1, filter: "blur(0px)", transition: spring.snappy },
    exit: { opacity: 0, scale: 0.25, filter: blurred, transition: exit },
  },
  roll: {
    initial: { opacity: 0, y: "100%", filter: blurred },
    animate: { opacity: 1, y: "0%", filter: "blur(0px)", transition: spring.snappy },
    exit: { opacity: 0, y: "-100%", filter: blurred, transition: exit },
  },
};

const still = { opacity: 1, scale: 1, y: "0%", filter: "blur(0px)" };

/**
 * One line of text that swaps in place: blurring through, rolling up, or
 * cascading letter by letter. Its width follows the new text on a spring.
 *
 * Use it inside any button or status line; `ActionSwap` is this plus
 * `ActionSwapIcon` inside a `Button`. Assistive technology reads the plain
 * text, and the animated layers are hidden from it.
 */
export function ActionSwapText({
  value,
  children,
  animation = "blur",
  className,
}: ActionSwapTextProps) {
  const reduce = useReducedMotion();
  const frame = useRef<HTMLSpanElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  // Null until the first measurement, which is the resting size, not a swap.
  const width = useRef<number | null>(null);
  const sizing = useRef<AnimationPlaybackControls | null>(null);

  // The frame holds an explicit width, read off the invisible ghost of the new
  // text, so the spring carries it there instead of the layout snapping. A real
  // width rather than a transform: the point is that what sits beside it moves.
  useLayoutEffect(() => {
    const frameElement = frame.current;
    const ghostElement = ghost.current;
    if (!frameElement || !ghostElement) return;
    const next = ghostElement.getBoundingClientRect().width;
    sizing.current?.stop();
    if (width.current !== null && Math.abs(next - width.current) > 0.5 && !reduce) {
      sizing.current = animate(frameElement, { width: next }, spring.snappy);
    } else {
      frameElement.style.width = `${next}px`;
    }
    width.current = next;
  }, [children, reduce]);

  // A web font arriving changes the width without a new label: follow it
  // directly, because that is not a swap.
  useEffect(() => {
    const frameElement = frame.current;
    const ghostElement = ghost.current;
    if (!frameElement || !ghostElement || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const next = ghostElement.getBoundingClientRect().width;
      if (Math.abs(next - (width.current ?? 0)) < 0.5) return;
      sizing.current?.stop();
      frameElement.style.width = `${next}px`;
      width.current = next;
    });
    observer.observe(ghostElement);
    return () => {
      observer.disconnect();
      sizing.current?.stop();
    };
  }, []);

  const letters = animation === "cascade" && !reduce ? graphemes(children) : null;
  const variants = textVariants[animation === "roll" || animation === "cascade" ? "roll" : "blur"];

  return (
    <span data-slot="action-swap-text" className={cn("inline-flex", className)}>
      <span className="sr-only">{children}</span>
      {/* Clipped above and below only, so a roll is cut at the line while a
          longer leaving label can still overhang the narrowing frame. The
          padding, cancelled by equal negative margins, gives descenders and
          the blur room without moving the layout. */}
      <span
        ref={frame}
        aria-hidden
        className="relative -my-[0.1em] inline-block py-[0.1em] whitespace-nowrap [clip-path:inset(0_-100vw)]"
      >
        <span ref={ghost} className="invisible inline-block w-max whitespace-pre">
          {children}
        </span>
        <AnimatePresence initial={false}>
          <motion.span
            key={value}
            initial={reduce ? false : "initial"}
            animate={reduce ? still : "animate"}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : "exit"}
            variants={letters ? undefined : variants}
            className="absolute start-0 top-[0.1em] inline-block whitespace-pre"
          >
            {letters
              ? letters.map((letter, position) => (
                  <motion.span
                    // The position is the identity: the letter in that slot is what rolls.
                    // oxlint-disable-next-line react/no-array-index-key
                    key={position}
                    custom={Math.min(position, STAGGER_CAP) * STAGGER}
                    variants={letterVariants}
                    // Its own states, so a label that swaps away and straight
                    // back re-enters from wherever its exit had reached.
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="inline-block whitespace-pre"
                  >
                    {letter}
                  </motion.span>
                ))
              : children}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}

export interface ActionSwapIconProps {
  /** Identifies the icon shown. A new value plays the swap. */
  value: string;
  children: ReactNode;
  /** How the old icon leaves and the new one arrives. `cascade` plays as `roll`. */
  animation?: ActionSwapAnimation;
  /** Size it here, such as `size-4`; the icon fills the box. */
  className?: string;
}

/**
 * An icon that swaps in place, blurring through or rolling up. Both icons share
 * one grid cell during the swap, so nothing beside it moves.
 */
export function ActionSwapIcon({
  value,
  children,
  animation = "blur",
  className,
}: ActionSwapIconProps) {
  const reduce = useReducedMotion();
  const variants = iconVariants[animation === "blur" ? "blur" : "roll"];

  return (
    <span
      data-slot="action-swap-icon"
      aria-hidden
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden [&_svg]:size-full",
        className,
      )}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          variants={variants}
          initial={reduce ? false : "initial"}
          animate={reduce ? still : "animate"}
          exit={reduce ? { opacity: 0, transition: { duration: 0 } } : "exit"}
          className="col-start-1 row-start-1 grid size-full place-items-center"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Letters as a reader sees them: an emoji or an accented letter is one piece. */
function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}
