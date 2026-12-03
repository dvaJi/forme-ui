"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import type { MotionValue, Variants } from "motion/react";
import type { ComponentProps, KeyboardEvent, ReactNode, RefObject } from "react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { renderAsChild } from "../../lib/as-child";
import { cn } from "../../lib/cn";
import { duration, ease, spring } from "../../lib/motion";
import { Button } from "../button/button";

export type TourSide = "top" | "bottom" | "left" | "right";
export type TourAlign = "start" | "center" | "end";

export interface TourStep {
  /**
   * The element to spotlight: a CSS selector or a ref. Leave it out for a
   * centred step with no spotlight, such as a welcome or a closing note. A
   * target that is missing or hidden falls back to the same centred card.
   */
  target?: string | RefObject<Element | null>;
  /** What this step is about, in a few words. Names the card for assistive technology. */
  title: ReactNode;
  /** One or two sentences under the title. */
  description?: ReactNode;
  /** The side of the target the card prefers. It flips when there is no room. */
  side?: TourSide;
  /** Where the card lines up along that side. */
  align?: TourAlign;
  /** Space between the target and the edge of the spotlight, in pixels. */
  padding?: number;
  /** The spotlight's corner radius. Defaults to the target's own radius plus `padding`, so the two stay concentric. */
  radius?: number;
}

export interface TourProps {
  /** The steps, in order. */
  steps: readonly TourStep[];
  /** Whether the tour is showing, for controlled use. */
  open?: boolean;
  /** Whether the tour starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the tour opens or closes, for any reason. */
  onOpenChange?: (open: boolean) => void;
  /** The index of the current step, for controlled use. */
  step?: number;
  /** The step an uncontrolled tour starts on each time it opens. */
  defaultStep?: number;
  /** Called with the new index whenever the step changes. */
  onStepChange?: (step: number) => void;
  /** Called when someone presses Done on the last step. */
  onComplete?: () => void;
  /** Called with the step they were on when someone ends the tour early: the close button or Escape. */
  onSkip?: (step: number) => void;
  /** A `TourTrigger`, and anything else that should sit beside it. */
  children?: ReactNode;
  /** Classes for the card. */
  className?: string;
}

// Keeps the card off the viewport edge, and apart from the spotlight.
const MARGIN = 12;
const GAP = 12;
// Below this width there is never room beside a target, so the card docks to
// whichever edge is further from it instead of hunting for a side.
const DOCK_BELOW = 640;
const FALLBACK_CARD = { width: 352, height: 180 };
const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;
const ORIGIN = {
  top: "bottom center",
  bottom: "top center",
  left: "center right",
  right: "center left",
  center: "center",
} as const;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

type Placement = TourSide | "center";

function resolveTarget(target: TourStep["target"]): Element | null {
  if (!target) return null;
  if (typeof target === "string") return document.querySelector(target);
  return target.current;
}

function measureHole(element: Element, step: TourStep): Box | null {
  const rect = element.getBoundingClientRect();
  // `display: none` measures as a zero box at the origin; treat it as missing.
  if (rect.width === 0 && rect.height === 0) return null;
  const padding = step.padding ?? 6;
  const own = Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
  return {
    x: rect.left - padding,
    y: rect.top - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
    radius: step.radius ?? own + padding,
  };
}

function placeCard(
  hole: Box | null,
  card: { width: number; height: number },
  step: TourStep,
  vw: number,
  vh: number,
): { x: number; y: number; side: Placement } {
  const clampX = (x: number) =>
    Math.min(Math.max(x, MARGIN), Math.max(MARGIN, vw - card.width - MARGIN));
  const clampY = (y: number) =>
    Math.min(Math.max(y, MARGIN), Math.max(MARGIN, vh - card.height - MARGIN));

  if (!hole) {
    return { x: clampX((vw - card.width) / 2), y: clampY((vh - card.height) / 2), side: "center" };
  }

  const dock = () => {
    const below = hole.y + hole.height / 2 < vh / 2;
    return {
      x: clampX((vw - card.width) / 2),
      y: clampY(below ? vh - card.height - MARGIN : MARGIN),
      side: below ? ("bottom" as const) : ("top" as const),
    };
  };
  if (vw < DOCK_BELOW) return dock();

  const room = {
    top: hole.y - GAP - MARGIN,
    bottom: vh - hole.y - hole.height - GAP - MARGIN,
    left: hole.x - GAP - MARGIN,
    right: vw - hole.x - hole.width - GAP - MARGIN,
  };
  const need = { top: card.height, bottom: card.height, left: card.width, right: card.width };
  const preferred = step.side ?? "bottom";
  const order: TourSide[] = [
    preferred,
    OPPOSITE[preferred],
    ...(["bottom", "top", "right", "left"] as const).filter(
      (side) => side !== preferred && side !== OPPOSITE[preferred],
    ),
  ];
  const side = order.find((candidate) => room[candidate] >= need[candidate]);
  // A target bigger than the viewport has no outside; dock over it instead.
  if (!side) return dock();

  const align = step.align ?? "center";
  const along = (start: number, size: number, own: number) =>
    align === "start" ? start : align === "end" ? start + size - own : start + size / 2 - own / 2;

  switch (side) {
    case "bottom":
      return {
        x: clampX(along(hole.x, hole.width, card.width)),
        y: clampY(hole.y + hole.height + GAP),
        side,
      };
    case "top":
      return {
        x: clampX(along(hole.x, hole.width, card.width)),
        y: clampY(hole.y - GAP - card.height),
        side,
      };
    case "right":
      return {
        x: clampX(hole.x + hole.width + GAP),
        y: clampY(along(hole.y, hole.height, card.height)),
        side,
      };
    case "left":
      return {
        x: clampX(hole.x - GAP - card.width),
        y: clampY(along(hole.y, hole.height, card.height)),
        side,
      };
  }
}

function nextButton(popup: HTMLElement | null) {
  return popup?.querySelector<HTMLButtonElement>("[data-tour-next]") ?? null;
}

function isOutOfView(element: Element) {
  const rect = element.getBoundingClientRect();
  return rect.top < MARGIN || rect.bottom > document.documentElement.clientHeight - MARGIN;
}

const content: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: 8 * direction, filter: "blur(3px)" }),
  center: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: {
      x: spring.snappy,
      opacity: { duration: duration.standard, ease: ease.entrance },
      filter: { duration: duration.standard, ease: ease.entrance },
    },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: -8 * direction,
    filter: "blur(3px)",
    transition: { duration: duration.fast, ease: ease.exit },
  }),
};

/**
 * A guided tour: a spotlight cut out of a scrim, and a card beside it that
 * walks through the steps.
 *
 * Between steps the spotlight and the card travel together on one spring, so
 * the eye follows from one control to the next instead of hunting for it. The
 * card is positioned here rather than by a Base UI positioner for that reason:
 * a positioner jumps to its new anchor, and the travel is the point.
 *
 * No provider. Put a `TourTrigger` inside, or control `open`; two tours on one
 * page are two `<Tour>`s.
 */
export function Tour({
  steps,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onComplete,
  onSkip,
  children,
  className,
}: TourProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [internalStep, setInternalStep] = useState(defaultStep);
  const [direction, setDirection] = useState(1);
  const [side, setSide] = useState<Placement>("center");
  const [contentHeight, setContentHeight] = useState<number | "auto">("auto");

  const open = openProp ?? internalOpen;
  const last = Math.max(steps.length - 1, 0);
  const index = Math.min(Math.max(stepProp ?? internalStep, 0), last);
  const current = steps[index];

  // Each opening starts from `defaultStep`. Adjusted during render rather than
  // in an effect, so the first frame of the card already shows the right step.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setInternalStep(defaultStep);
      setDirection(1);
      // The last step's height would otherwise spring back on every reopen.
      setContentHeight("auto");
    }
  }

  const reduced = useReducedMotion() ?? false;
  const id = useId();
  const maskId = `tour-mask-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const titleId = `${maskId}-title-${index}`;
  const descriptionId = `${maskId}-description-${index}`;

  const holeX = useMotionValue(0);
  const holeY = useMotionValue(0);
  const holeWidth = useMotionValue(0);
  const holeHeight = useMotionValue(0);
  const holeRadius = useMotionValue(0);
  const ringOpacity = useMotionValue(0);
  const cardX = useMotionValue(0);
  const cardY = useMotionValue(0);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(current);
  const reducedRef = useRef(reduced);
  const gliding = useRef(false);
  const glideToken = useRef(0);
  const placed = useRef(false);
  const cardPlaced = useRef(false);

  useLayoutEffect(() => {
    stepRef.current = current;
    reducedRef.current = reduced;
  });

  /**
   * Measures the target and moves the spotlight and the card to it. A glide
   * runs on the spring; anything else (scroll, resize, the card's own height
   * changing) jumps, so the spotlight sits on a scrolling target 1:1 instead of
   * trailing it. A scroll during a glide retargets the spring, which keeps its
   * velocity rather than restarting.
   */
  const place = useCallback(
    (glide: boolean, from?: Box) => {
      const step = stepRef.current;
      if (!step) return;
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const element = resolveTarget(step.target);
      const hole = element ? measureHole(element, step) : null;
      const card = cardRef.current
        ? { width: cardRef.current.offsetWidth, height: cardRef.current.offsetHeight }
        : FALLBACK_CARD;
      const position = placeCard(hole, card, step, vw, vh);
      setSide(position.side);

      // No target: the spotlight closes to a point in the middle, so moving to
      // or from a centred step still reads as one shape changing.
      const box = hole ?? { x: vw / 2, y: vh / 2, width: 0, height: 0, radius: 0 };
      const pairs: [MotionValue<number>, number][] = [
        [holeX, box.x],
        [holeY, box.y],
        [holeWidth, box.width],
        [holeHeight, box.height],
        [holeRadius, box.radius],
        [cardX, position.x],
        [cardY, position.y],
      ];

      // The card can mount a frame after the tour opens; its first position is
      // a jump, or it would fly in from the corner of the viewport.
      if (cardRef.current && !cardPlaced.current) {
        cardPlaced.current = true;
        cardX.jump(position.x);
        cardY.jump(position.y);
      }

      animate(ringOpacity, hole ? 1 : 0, { duration: duration.fast, ease: ease.standard });

      if (from) {
        holeX.jump(from.x);
        holeY.jump(from.y);
        holeWidth.jump(from.width);
        holeHeight.jump(from.height);
        holeRadius.jump(from.radius);
        // Only the spotlight closes in; the card is already where it belongs.
        cardX.jump(position.x);
        cardY.jump(position.y);
      }

      if (!glide || reducedRef.current) {
        for (const [value, target] of pairs) value.jump(target);
        return;
      }

      const token = ++glideToken.current;
      gliding.current = true;
      const controls = pairs.map(([value, target]) => animate(value, target, spring.gentle));
      void Promise.all(controls).then(() => {
        if (token === glideToken.current) gliding.current = false;
        return undefined;
      });
    },
    [holeX, holeY, holeWidth, holeHeight, holeRadius, ringOpacity, cardX, cardY],
  );

  // Placement on open and on every step change.
  useLayoutEffect(() => {
    if (!open) {
      placed.current = false;
      cardPlaced.current = false;
      return;
    }
    const step = stepRef.current;
    const element = resolveTarget(step?.target);
    if (element && isOutOfView(element)) {
      element.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    }
    if (placed.current) {
      place(true);
      return;
    }
    placed.current = true;
    // First placement: the spotlight starts a little wider and closes in on
    // the target, like a lens finding focus. Once per opening, never per step.
    const hole = element && step ? measureHole(element, step) : null;
    if (!hole || reduced) return place(false);
    const spread = 24;
    place(true, {
      x: hole.x - spread,
      y: hole.y - spread,
      width: hole.width + spread * 2,
      height: hole.height + spread * 2,
      radius: hole.radius + spread,
    });
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- `index` is the trigger; the step is read from its ref so a parent passing a fresh `steps` array each render does not replay the glide
  }, [open, index, reduced, place]);

  // Tracking: scroll in any container, resize, and the target changing size.
  useEffect(() => {
    if (!open) return;
    const follow = () => place(gliding.current);
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", follow, { capture: true, passive: true });
    const observer = new ResizeObserver(follow);
    const element = resolveTarget(stepRef.current?.target);
    if (element) observer.observe(element);
    return () => {
      window.removeEventListener("resize", follow);
      window.removeEventListener("scroll", follow, { capture: true });
      observer.disconnect();
    };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- re-observe when the step, and so the target, changes
  }, [open, index, place]);

  // The card's own size changes as steps swap; keep it placed as it grows.
  const attachCard = useCallback(
    (node: HTMLDivElement | null) => {
      cardRef.current = node;
      if (!node) return;
      const observer = new ResizeObserver(() => place(gliding.current));
      observer.observe(node);
      return () => observer.disconnect();
    },
    [place],
  );

  const attachContent = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const observer = new ResizeObserver(() => setContentHeight(node.offsetHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Back disappears on the first step; if it had focus, hand focus to Next
  // rather than letting it fall to the body.
  useEffect(() => {
    if (!open) return;
    const popup = popupRef.current;
    if (popup && !popup.contains(document.activeElement)) {
      nextButton(popup)?.focus({ preventScroll: true });
    }
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- re-checked on every step, when Back may have just unmounted
  }, [open, index]);

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const go = (target: number) => {
    if (target < 0 || target > last || target === index) return;
    setDirection(target > index ? 1 : -1);
    if (stepProp === undefined) setInternalStep(target);
    onStepChange?.(target);
  };

  const skip = () => {
    onSkip?.(index);
    setOpen(false);
  };

  const next = () => {
    if (index < last) return go(index + 1);
    onComplete?.();
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select, [contenteditable='true']")) return;
    if (event.key === "ArrowRight" && index < last) {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1);
    }
  };

  return (
    <DialogPrimitive.Root
      open={open}
      // Focus stays in the card, but the page keeps scrolling: the spotlight
      // follows its target, and someone can look around before moving on.
      modal="trap-focus"
      // A stray click on the scrim should not throw away someone's place.
      disablePointerDismissal
      onOpenChange={(nextOpen) => {
        if (nextOpen) setOpen(true);
        else skip();
      }}
    >
      {children}
      <DialogPrimitive.Portal>
        <MotionConfig reducedMotion="user">
          <DialogPrimitive.Backdrop
            data-slot="tour-backdrop"
            className="fixed inset-0 z-50 transition-opacity duration-modal ease-entrance data-[ending-style]:opacity-0 data-[ending-style]:duration-fast data-[ending-style]:ease-exit data-[starting-style]:opacity-0"
          >
            <svg aria-hidden className="absolute inset-0 size-full">
              <defs>
                <mask id={maskId}>
                  <rect width="100%" height="100%" fill="white" />
                  <motion.rect
                    x={holeX}
                    y={holeY}
                    width={holeWidth}
                    height={holeHeight}
                    rx={holeRadius}
                    fill="black"
                  />
                </mask>
              </defs>
              <rect width="100%" height="100%" className="fill-scrim" mask={`url(#${maskId})`} />
              <motion.rect
                x={holeX}
                y={holeY}
                width={holeWidth}
                height={holeHeight}
                rx={holeRadius}
                strokeWidth={1.5}
                className="fill-none stroke-ring"
                style={{ opacity: ringOpacity }}
              />
            </svg>
          </DialogPrimitive.Backdrop>

          <motion.div
            ref={attachCard}
            data-slot="tour-card-position"
            className="fixed top-0 left-0 z-50"
            style={{ x: cardX, y: cardY }}
          >
            <DialogPrimitive.Popup
              ref={popupRef}
              data-slot="tour-card"
              initialFocus={() => nextButton(popupRef.current)}
              aria-labelledby={titleId}
              aria-describedby={current?.description ? descriptionId : undefined}
              onKeyDown={onKeyDown}
              style={{ transformOrigin: ORIGIN[side] }}
              className={cn(
                "grid w-[min(22rem,calc(100vw-1.5rem))] gap-3 rounded-xl floating p-4 text-popover-foreground outline-none",
                "transition-[opacity,scale,filter] duration-standard ease-entrance data-[ending-style]:scale-96 data-[ending-style]:opacity-0 data-[ending-style]:blur-[3px] data-[ending-style]:duration-fast data-[ending-style]:ease-exit data-[starting-style]:scale-96 data-[starting-style]:opacity-0 data-[starting-style]:blur-[3px]",
                className,
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-caption-1-medium text-muted-foreground tnum">
                  Step {index + 1} of {steps.length}
                </p>
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  leadingIcon={X}
                  aria-label="End tour"
                  onClick={skip}
                  className="-me-1.5"
                />
              </div>

              <motion.div
                className="relative -mx-1 overflow-hidden px-1"
                initial={false}
                animate={{ height: contentHeight }}
                transition={reduced ? { duration: 0 } : spring.gentle}
              >
                <div ref={attachContent}>
                  <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                    <motion.div
                      key={index}
                      custom={direction}
                      variants={content}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="grid gap-1"
                    >
                      <h2 id={titleId} className="text-body-semibold text-foreground">
                        {current?.title}
                      </h2>
                      {current?.description ? (
                        <p id={descriptionId} className="text-body-regular text-muted-foreground">
                          {current.description}
                        </p>
                      ) : null}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <TourProgress count={steps.length} index={index} />
                <div className="flex items-center gap-2">
                  {index > 0 ? (
                    <Button variant="secondary" size="small" onClick={() => go(index - 1)}>
                      Back
                    </Button>
                  ) : null}
                  <Button data-tour-next variant="primary" size="small" onClick={next}>
                    {index === last ? "Done" : "Next"}
                  </Button>
                </div>
              </div>

              <p className="sr-only">
                Use the left and right arrow keys to move between steps, and Escape to end the tour.
              </p>
              <p aria-live="polite" className="sr-only">
                Step {index + 1} of {steps.length}: {current?.title}
              </p>
            </DialogPrimitive.Popup>
          </motion.div>
        </MotionConfig>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/**
 * Dots for the steps, with one marker that slides along them. A transform on
 * a single element rather than a shared `layoutId`: the card itself is moving
 * while this animates, and a layout animation would measure that travel too.
 */
function TourProgress({ count, index }: { count: number; index: number }) {
  // A dot is 6px with a 6px gap.
  const pitch = 12;
  return (
    <div aria-hidden className="relative flex items-center gap-1.5">
      {Array.from({ length: count }, (_, dot) => (
        <span
          key={dot}
          className={cn("size-1.5 rounded-full", dot < index ? "bg-muted-foreground" : "bg-border")}
        />
      ))}
      <motion.span
        className="absolute top-0 left-0 size-1.5 rounded-full bg-primary"
        initial={false}
        animate={{ x: index * pitch }}
        transition={spring.snappy}
      />
    </div>
  );
}

export interface TourTriggerProps extends ComponentProps<typeof DialogPrimitive.Trigger> {
  /** Render as the single child element instead of a `<button>`, keeping the open behaviour. */
  asChild?: boolean;
}

/** Opens the tour it sits inside. Focus comes back here when the tour ends. */
export function TourTrigger({ asChild, children, ...props }: TourTriggerProps) {
  return (
    <DialogPrimitive.Trigger
      data-slot="tour-trigger"
      {...renderAsChild(asChild, children)}
      {...props}
    >
      {children}
    </DialogPrimitive.Trigger>
  );
}
