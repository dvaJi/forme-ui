"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { Pipette } from "lucide-react";
import { AnimatePresence, arc, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useId, useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, PointerEvent, ReactNode } from "react";

import { cn } from "../../lib/cn";
import {
  type Hsva,
  type Rgba,
  clamp,
  formatHex,
  hslToHsv,
  hsvToHsl,
  hsvaToRgba,
  parseHex,
  rgbaToHsva,
} from "../../lib/color";
import { duration, ease, spring } from "../../lib/motion";

export { formatHex, hsvaToRgba, parseHex, rgbaToHsva } from "../../lib/color";
export type { Hsva, Rgba } from "../../lib/color";

/**
 * The transparency checkerboard, built from tokens rather than two fixed greys.
 *
 * It is decorative, but it is not chrome over a photo: it has to read as "no
 * colour here" in both themes, which a pair of hardcoded greys stops doing the
 * moment the surface is rethemed. Mixing the foreground into the background gives
 * a light pair on a light page and a dark pair on a dark one from one rule.
 */
const CHECKERBOARD =
  "repeating-conic-gradient(var(--background) 0% 25%, color-mix(in oklab, var(--foreground) 10%, var(--background)) 0% 50%) 0 0 / 8px 8px";

/**
 * A hue spectrum is the colours themselves — the one gradient that cannot be
 * expressed in theme tokens, because it *is* the data. Same exception as a brand
 * mark's own colours.
 */
const HUE_SPECTRUM =
  "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)";

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface ColorPickerContextValue {
  id: string;
  hsva: Hsva;
  rgba: Rgba;
  hex: string;
  alpha: boolean;
  disabled: boolean;
  update: (next: Hsva) => void;
  commit: () => void;
}

const ColorPickerContext = createContext<ColorPickerContextValue | null>(null);

function usePickerContext(component: string) {
  const context = useContext(ColorPickerContext);
  if (!context) throw new Error(`${component} must be used inside <ColorPicker>`);
  return context;
}

export interface UseColorPickerResult {
  hex: string;
  rgba: Rgba;
  hsva: Hsva;
  alpha: boolean;
  disabled: boolean;
  /** Accepts any hex form. Invalid input is ignored. */
  setColor: (value: string) => void;
}

/** The current colour and a setter, for a custom part inside a `ColorPicker`. */
export function useColorPicker(): UseColorPickerResult {
  const picker = usePickerContext("useColorPicker");
  return {
    hex: picker.hex,
    rgba: picker.rgba,
    hsva: picker.hsva,
    alpha: picker.alpha,
    disabled: picker.disabled,
    setColor: (input) => {
      const parsed = parseHex(input);
      if (!parsed) return;
      picker.update(rgbaToHsva(parsed, picker.hsva));
      picker.commit();
    },
  };
}

// ---------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------

export interface ColorPickerProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Controlled hex colour, `#rgb`, `#rrggbb` or `#rrggbbaa`. */
  value?: string;
  /** The colour when uncontrolled. Default: `#3478f6` */
  defaultValue?: string;
  /** Fires on every change while dragging or typing, as a lowercase hex. */
  onValueChange?: (value: string) => void;
  /** Fires once an interaction settles: pointer release, key, preset or field commit. */
  onValueCommit?: (value: string) => void;
  /** Allow transparency. When false the value is always opaque. Default true. */
  alpha?: boolean;
  /** Submits the hex value with a form under this name. */
  name?: string;
  /** Controlled open state for the trigger and its panel. */
  open?: boolean;
  /** Whether the panel starts open when uncontrolled. Default false */
  defaultOpen?: boolean;
  /** Called when the panel opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Accessible name for the picker as a whole. */
  label?: string;
  disabled?: boolean;
}

/**
 * A colour picker: a trigger chip that opens a saturation/brightness area, a hue
 * rail, an opacity rail, a hex field and optional numeric channels.
 *
 * **The value is HSVA internally, not RGB.** Hue is one number a single rail can
 * own, and saturation and brightness are the two axes of the area, so the state
 * a drag touches is the state that is drawn. The hex the rest of the app sees is
 * derived, never stored, which is why it cannot drift from the thumbs.
 *
 * **`onValueChange` and `onValueCommit` are separate** because a drag is one
 * interaction and hundreds of values: a form should save on release, while a live
 * preview follows every frame.
 *
 * **Compose the parts you want.** A picker with no hex field is
 * `<ColorPickerContent><ColorPickerArea /><ColorPickerHue /></ColorPickerContent>`;
 * the channels and presets are additions, not modes.
 */
export function ColorPicker({
  value,
  defaultValue = "#3478f6",
  onValueChange,
  onValueCommit,
  alpha = true,
  name,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  label,
  disabled = false,
  className,
  children,
  ...props
}: ColorPickerProps) {
  const id = useId();

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (next === open) return;
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const controlled = value !== undefined;
  const incoming = controlled ? value : defaultValue;
  const [state, setState] = useState(() => ({
    source: incoming,
    hsva: rgbaToHsva(parseHex(incoming) ?? { r: 0, g: 0, b: 0, a: 1 }),
  }));

  // A controlled value the picker did not emit itself is re-read during render,
  // so the thumbs never paint a stale colour for a frame.
  let hsva = state.hsva;
  if (controlled && value !== state.source) {
    const parsed = parseHex(value);
    hsva = parsed ? rgbaToHsva(parsed, state.hsva) : state.hsva;
    setState({ source: value, hsva });
  }
  if (!alpha && hsva.a !== 1) hsva = { ...hsva, a: 1 };

  const rgba = hsvaToRgba(hsva);
  const hex = formatHex(rgba);

  // Handlers read the latest emitted hex, which is ahead of the render that
  // commits it — a pointer release in the same frame as the last move would
  // otherwise report the previous colour.
  const hexRef = useRef(hex);
  useLayoutEffect(() => {
    hexRef.current = hex;
  }, [hex]);

  const update = (next: Hsva) => {
    const clean: Hsva = {
      h: clamp(next.h, 0, 360),
      s: clamp(next.s, 0, 100),
      v: clamp(next.v, 0, 100),
      a: alpha ? clamp(next.a, 0, 1) : 1,
    };
    const nextHex = formatHex(hsvaToRgba(clean));
    const changed = nextHex !== hexRef.current;
    hexRef.current = nextHex;
    setState({ source: nextHex, hsva: clean });
    if (changed) onValueChange?.(nextHex);
  };

  const context: ColorPickerContextValue = {
    id,
    hsva,
    rgba,
    hex,
    alpha,
    disabled,
    update,
    commit: () => onValueCommit?.(hexRef.current),
  };

  return (
    <ColorPickerContext.Provider value={context}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <div
          data-slot="color-picker"
          aria-label={label}
          className={cn("relative flex w-full min-w-0 max-w-72 flex-col gap-3", className)}
          {...props}
        >
          {children}
          {name ? <input type="hidden" name={name} value={hex} /> : null}
        </div>
      </PopoverPrimitive.Root>
    </ColorPickerContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// The loupe
// ---------------------------------------------------------------------------

// The loupe lifts with a visible overshoot so it reads as picked up, unlike the
// calm glide the thumb itself uses.
const LOUPE_LIFT = { type: "spring", stiffness: 520, damping: 24, mass: 0.6 } as const;
const LOUPE_DROP = { duration: duration.fast, ease: ease.exit } as const;

/**
 * A magnified disc above the thumb while dragging.
 *
 * Picking an exact colour is a precision task, and the thumb covers the very
 * pixels being chosen. The loupe answers "what am I on?" without moving the
 * pointer. Its white ring and shadow are fixed black and white rather than
 * tokens: they sit on top of an arbitrary colour, so they cannot take their
 * contrast from the theme.
 */
function Loupe({ color, active }: { color: string; active: boolean }) {
  const reduce = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {active ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute bottom-[calc(100%+12px)] left-1/2 z-10 -ml-5 block size-10"
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.3, y: 16 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0, transition: LOUPE_LIFT }}
          exit={
            reduce
              ? { opacity: 0, transition: { duration: 0 } }
              : { opacity: 0, scale: 0.3, y: 16, transition: LOUPE_DROP }
          }
        >
          {/* A square with one sharp corner, turned so the point aims at the thumb. */}
          <span
            className="absolute inset-0 -rotate-45 overflow-hidden rounded-[50%_50%_50%_0] border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_6px_16px_rgb(0_0_0/0.28)]"
            style={{ background: CHECKERBOARD }}
          >
            <span className="absolute inset-0" style={{ background: color }} />
          </span>
        </motion.span>
      ) : null}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// 2D area
// ---------------------------------------------------------------------------

/** Arrow, Page and Home/End stepping. Returns the delta, or null when unhandled. */
function keyStep(event: KeyboardEvent, big: number) {
  const step = event.shiftKey ? big : 1;
  switch (event.key) {
    case "ArrowRight":
      return { axis: "x" as const, delta: step };
    case "ArrowLeft":
      return { axis: "x" as const, delta: -step };
    case "ArrowUp":
      return { axis: "y" as const, delta: step };
    case "ArrowDown":
      return { axis: "y" as const, delta: -step };
    case "PageUp":
      return { axis: "y" as const, delta: big };
    case "PageDown":
      return { axis: "y" as const, delta: -big };
    case "Home":
      return "min" as const;
    case "End":
      return "max" as const;
    default:
      return null;
  }
}

export interface ColorPickerAreaProps extends Omit<ComponentProps<"div">, "children"> {
  /** Accessible name for the 2D control. Default "Saturation and brightness" */
  label?: string;
}

/**
 * Saturation across, brightness up. The thumb is a 2D slider: one control, two
 * values, stepping with the arrows and jumping with Home/End on saturation.
 */
export function ColorPickerArea({
  label = "Saturation and brightness",
  className,
  ...props
}: ColorPickerAreaProps) {
  const { hsva, rgba, disabled, update, commit } = usePickerContext("ColorPickerArea");
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  const rgb = `rgb(${rgba.r} ${rgba.g} ${rgba.b})`;
  const saturation = Math.round(hsva.s);
  const brightness = Math.round(hsva.v);

  const pointAt = (event: PointerEvent<HTMLDivElement>) => {
    const rect = railRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    update({
      ...hsva,
      s: clamp((event.clientX - rect.left) / rect.width, 0, 1) * 100,
      v: (1 - clamp((event.clientY - rect.top) / rect.height, 0, 1)) * 100,
    });
  };

  const end = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    draggingRef.current = false;
    setDragging(false);
    commit();
  };

  return (
    <div
      {...props}
      ref={railRef}
      data-slot="color-picker-area"
      onPointerDown={(event) => {
        if (disabled || event.button !== 0) return;
        draggingRef.current = true;
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
        thumbRef.current?.focus({ preventScroll: true });
        pointAt(event);
      }}
      onPointerMove={(event) => {
        if (draggingRef.current) pointAt(event);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      className={cn(
        // No `overflow-hidden`: the loupe sits above the thumb and would be
        // clipped by the very surface it magnifies. The washes are rounded on
        // their own instead, and nothing paints outside the box but the loupe.
        "relative h-40 w-full touch-none rounded-xl",
        disabled ? "cursor-not-allowed" : "cursor-crosshair",
        className,
      )}
      // The white-to-hue wash is the saturation axis and the black is brightness.
      // Both are data, like a hue spectrum, so they are not token colours.
      style={{
        background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsva.h} 100% 50%))`,
        backgroundClip: "padding-box",
        ...props.style,
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-black/10 ring-inset"
      />
      <div
        ref={thumbRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-roledescription="2D slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={saturation}
        aria-valuetext={`Saturation ${saturation}%, brightness ${brightness}%`}
        aria-disabled={disabled || undefined}
        onKeyDown={(event) => {
          if (disabled) return;
          const step = keyStep(event, 10);
          if (!step) return;
          event.preventDefault();
          if (step === "min") update({ ...hsva, s: 0 });
          else if (step === "max") update({ ...hsva, s: 100 });
          else if (step.axis === "x") update({ ...hsva, s: hsva.s + step.delta });
          else update({ ...hsva, v: hsva.v + step.delta });
          commit();
        }}
        className="absolute top-0 left-0 size-[18px] translate-x-0 translate-y-0 rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        style={{
          left: `${hsva.s}%`,
          top: `${100 - hsva.v}%`,
          // Centre the disc on the point it names. The ring is white because it
          // sits on an arbitrary colour, same as the loupe.
          transform: "translate(-50%, -50%)",
        }}
      >
        <span
          aria-hidden
          className="block size-full rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.12),0_2px_6px_rgb(0_0_0/0.25)]"
          style={{ backgroundColor: rgb }}
        />
        <Loupe color={rgb} active={dragging} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hue and opacity rails
// ---------------------------------------------------------------------------

interface ChannelRailProps {
  value: number;
  max: number;
  onValue: (next: number) => void;
  label: string;
  valueText: string;
  background: string;
  thumbColor: string;
  className?: string;
}

function ChannelRail({
  value,
  max,
  onValue,
  label,
  valueText,
  background,
  thumbColor,
  className,
}: ChannelRailProps) {
  const { disabled, commit } = usePickerContext("ColorPicker rail");
  const reduce = useReducedMotion();

  return (
    <SliderPrimitive.Root
      value={value}
      min={0}
      max={max}
      step={1}
      disabled={disabled}
      // `edge` insets the thumb at either end, so it stays inside the rounded
      // rail instead of hanging over the corner at 0 and 100.
      thumbAlignment="edge"
      onValueChange={(next) => onValue(next)}
      onValueCommitted={() => commit()}
      className={cn("w-full", className)}
    >
      <SliderPrimitive.Control
        data-slot="color-picker-rail"
        className="relative h-3.5 w-full touch-none rounded-full"
        style={{ background }}
      >
        <SliderPrimitive.Track className="absolute inset-0 rounded-full">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-black/10 ring-inset"
          />
        </SliderPrimitive.Track>

        <SliderPrimitive.Thumb
          getAriaLabel={() => label}
          getAriaValueText={() => valueText}
          className={cn(
            "size-4.5 rounded-full outline-none",
            disabled ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
          )}
          render={
            // `render` rather than `asChild`: Base UI merges its props — including
            // the position it computes — onto this element, so the press spring
            // and the placement share one node.
            <motion.div
              whileTap={reduce || disabled ? undefined : { scale: 0.86 }}
              transition={spring.snappy}
            />
          }
        >
          <span
            aria-hidden
            className="block size-full rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.12),0_2px_6px_rgb(0_0_0/0.25)]"
            style={{ backgroundColor: thumbColor }}
          />
        </SliderPrimitive.Thumb>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export interface ColorPickerHueProps {
  /** Accessible name for the hue rail. Default "Hue" */
  label?: string;
  className?: string;
}

export function ColorPickerHue({ label = "Hue", className }: ColorPickerHueProps) {
  const { hsva, update } = usePickerContext("ColorPickerHue");
  return (
    <ChannelRail
      value={Math.round(hsva.h)}
      max={360}
      onValue={(next) => update({ ...hsva, h: next })}
      label={label}
      valueText={`${Math.round(hsva.h)} degrees`}
      background={HUE_SPECTRUM}
      thumbColor={`hsl(${hsva.h} 100% 50%)`}
      className={className}
    />
  );
}

export interface ColorPickerAlphaProps {
  /** Accessible name for the opacity rail. Default "Opacity" */
  label?: string;
  className?: string;
}

/** Renders nothing when the picker has `alpha={false}`. */
export function ColorPickerAlpha({ label = "Opacity", className }: ColorPickerAlphaProps) {
  const { hsva, rgba, alpha, update } = usePickerContext("ColorPickerAlpha");
  if (!alpha) return null;

  const rgb = `${rgba.r} ${rgba.g} ${rgba.b}`;
  const percent = Math.round(hsva.a * 100);

  return (
    <ChannelRail
      value={percent}
      max={100}
      onValue={(next) => update({ ...hsva, a: Math.round(next) / 100 })}
      label={label}
      valueText={`${percent}%`}
      background={`linear-gradient(to right, rgb(${rgb} / 0), rgb(${rgb})), ${CHECKERBOARD}`}
      thumbColor={`rgb(${rgb} / ${hsva.a})`}
      className={className}
    />
  );
}

// ---------------------------------------------------------------------------
// Swatch
// ---------------------------------------------------------------------------

export type ColorPickerSwatchProps = Omit<ComponentProps<"span">, "children">;

/** The current colour over a transparency checkerboard. Decorative. */
export function ColorPickerSwatch({ className, style, ...props }: ColorPickerSwatchProps) {
  const { hex } = usePickerContext("ColorPickerSwatch");
  return (
    <span
      {...props}
      aria-hidden
      className={cn("relative block size-9 shrink-0 overflow-hidden rounded-full", className)}
      style={{ ...style, background: CHECKERBOARD }}
    >
      <span
        className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/10"
        style={{ backgroundColor: hex }}
      />
    </span>
  );
}

// ---------------------------------------------------------------------------
// Fields
// ---------------------------------------------------------------------------

const FIELD =
  "h-9 w-full min-w-0 rounded-md border border-control-border bg-card well text-body-2-regular text-foreground tabular-nums outline-none hover:border-control-border-hover focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50";

/** A horizontal shake for rejected input, dropped under reduced motion. */
function useRejectShake() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  return {
    ref,
    shake: () => {
      const node = ref.current;
      if (reduce || !node) return;
      node.animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-5px)" },
          { transform: "translateX(5px)" },
          { transform: "translateX(-3px)" },
          { transform: "translateX(3px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 300, easing: "ease-out" },
      );
    },
  };
}

export interface ColorPickerHexInputProps extends Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "type"
> {}

/**
 * The hex field.
 *
 * A half-typed hex is not a colour, so the text is held in a draft while the
 * value only follows a full 6- or 8-digit entry — typing `abc` toward `abcdef`
 * must not flash a short-form red. On blur an invalid draft snaps back to the
 * real value with a shake rather than silently doing nothing.
 */
export function ColorPickerHexInput({
  className,
  onChange,
  onBlur,
  onKeyDown,
  "aria-label": ariaLabel,
  ...props
}: ColorPickerHexInputProps) {
  const { hsva, hex, update, commit, disabled } = usePickerContext("ColorPickerHexInput");
  const [draft, setDraft] = useState<string | null>(null);
  const { ref, shake } = useRejectShake();

  const settle = () => {
    if (draft === null) return;
    const parsed = parseHex(draft);
    if (parsed) {
      update(rgbaToHsva(parsed, hsva));
      commit();
    } else shake();
    setDraft(null);
  };

  return (
    <div ref={ref} className={cn("relative min-w-0 flex-1", className)}>
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-body-2-regular text-muted-foreground"
      >
        #
      </span>
      <input
        {...props}
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        maxLength={9}
        disabled={disabled}
        aria-label={ariaLabel ?? "Hex colour"}
        value={draft ?? hex.slice(1).toUpperCase()}
        onChange={(event) => {
          onChange?.(event);
          const next = event.target.value.replace(/^#/, "");
          setDraft(next);
          if (next.length === 6 || next.length === 8) {
            const parsed = parseHex(next);
            if (parsed) update(rgbaToHsva(parsed, hsva));
          }
        }}
        onBlur={(event) => {
          onBlur?.(event);
          settle();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Enter") settle();
          if (event.key === "Escape" && draft !== null) {
            event.preventDefault();
            setDraft(null);
          }
        }}
        className={cn(FIELD, "w-full pr-3 pl-6 font-mono uppercase")}
      />
    </div>
  );
}

interface ChannelSpec {
  key: string;
  short: string;
  name: string;
  max: number;
  value: number;
  set: (next: number) => Hsva;
}

function ChannelField({ spec }: { spec: ChannelSpec }) {
  const { update, commit, disabled } = usePickerContext("ColorPickerChannels");
  const [draft, setDraft] = useState<string | null>(null);
  const shown = Math.round(spec.value);

  return (
    <label className="flex min-w-0 flex-1 flex-col items-center gap-1">
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        disabled={disabled}
        aria-label={spec.name}
        value={draft ?? String(shown)}
        onChange={(event) => {
          const next = event.target.value.replace(/[^\d]/g, "").slice(0, 3);
          setDraft(next);
          // An empty field is mid-edit, not zero: clearing to retype must not
          // drive the colour to black.
          if (next !== "") update(spec.set(clamp(Number(next), 0, spec.max)));
        }}
        onBlur={() => {
          if (draft !== null) commit();
          setDraft(null);
        }}
        onKeyDown={(event) => {
          const delta = event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
          if (delta) {
            event.preventDefault();
            setDraft(null);
            update(spec.set(clamp(shown + delta * (event.shiftKey ? 10 : 1), 0, spec.max)));
            commit();
          } else if (event.key === "Enter") {
            setDraft(null);
            commit();
          }
        }}
        className={cn(FIELD, "px-1 text-center")}
      />
      <span aria-hidden className="text-caption-2-medium text-muted-foreground">
        {spec.short}
      </span>
    </label>
  );
}

export interface ColorPickerChannelsProps extends Omit<ComponentProps<"div">, "children"> {
  /** Which channels to edit. Default "rgb" */
  format?: "rgb" | "hsl";
}

/** Numeric RGB or HSL fields, plus opacity when alpha is enabled. Arrow keys nudge. */
export function ColorPickerChannels({
  format = "rgb",
  className,
  ...props
}: ColorPickerChannelsProps) {
  const { hsva, rgba, alpha } = usePickerContext("ColorPickerChannels");
  const fromRgb = (patch: Partial<Rgba>) => rgbaToHsva({ ...rgba, ...patch }, hsva);

  let specs: ChannelSpec[];
  if (format === "hsl") {
    const hsl = hsvToHsl(hsva);
    specs = [
      {
        key: "h",
        short: "H",
        name: "Hue",
        max: 360,
        value: hsl.h,
        set: (n) => hslToHsv(n, hsl.s, hsl.l, hsva.a),
      },
      {
        key: "s",
        short: "S",
        name: "Saturation",
        max: 100,
        value: hsl.s,
        set: (n) => hslToHsv(hsl.h, n, hsl.l, hsva.a),
      },
      {
        key: "l",
        short: "L",
        name: "Lightness",
        max: 100,
        value: hsl.l,
        set: (n) => hslToHsv(hsl.h, hsl.s, n, hsva.a),
      },
    ];
  } else {
    specs = [
      { key: "r", short: "R", name: "Red", max: 255, value: rgba.r, set: (n) => fromRgb({ r: n }) },
      {
        key: "g",
        short: "G",
        name: "Green",
        max: 255,
        value: rgba.g,
        set: (n) => fromRgb({ g: n }),
      },
      {
        key: "b",
        short: "B",
        name: "Blue",
        max: 255,
        value: rgba.b,
        set: (n) => fromRgb({ b: n }),
      },
    ];
  }

  if (alpha) {
    specs.push({
      key: "a",
      short: "A",
      name: "Opacity percent",
      max: 100,
      value: hsva.a * 100,
      set: (n) => ({ ...hsva, a: n / 100 }),
    });
  }

  return (
    <div {...props} className={cn("flex min-w-0 flex-1 gap-1.5", className)}>
      {specs.map((spec) => (
        <ChannelField key={`${format}-${spec.key}`} spec={spec} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Eye dropper
// ---------------------------------------------------------------------------

type EyeDropperApi = new () => { open: () => Promise<{ sRGBHex: string }> };

export interface ColorPickerEyeDropperProps extends Omit<ComponentProps<"button">, "type"> {
  children?: ReactNode;
}

/**
 * Samples a colour from anywhere on screen.
 *
 * The browser owns the interaction — it is the only way to read pixels outside
 * the page — so this button is a thin wrapper. It renders nothing where the API
 * is missing (Firefox, Safari), because a button that does nothing is worse than
 * no button. Detection is in an effect: reading `window` during render would
 * break the server render.
 */
export function ColorPickerEyeDropper({
  className,
  children,
  onClick,
  "aria-label": ariaLabel,
  ...props
}: ColorPickerEyeDropperProps) {
  const { hsva, update, commit, disabled } = usePickerContext("ColorPickerEyeDropper");
  const reduce = useReducedMotion();
  // Read once, lazily, and only on the client: `window` does not exist during a
  // server render, and the API never changes after load, so there is nothing for
  // an effect to watch.
  const [Api] = useState<EyeDropperApi | null>(() =>
    typeof window === "undefined"
      ? null
      : ((window as Window & { EyeDropper?: EyeDropperApi }).EyeDropper ?? null),
  );

  if (!Api) return null;

  return (
    <motion.button
      {...(props as ComponentProps<typeof motion.button>)}
      type="button"
      disabled={disabled}
      aria-label={ariaLabel ?? "Pick a colour from the screen"}
      whileTap={reduce || disabled ? undefined : { scale: 0.92 }}
      transition={spring.snappy}
      onClick={async (event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        try {
          const { sRGBHex } = await new Api().open();
          const parsed = parseHex(sRGBHex);
          if (!parsed) return;
          // The sampled colour carries no alpha of its own, so the current
          // opacity is kept rather than reset to opaque.
          update(rgbaToHsva({ ...parsed, a: hsva.a }, hsva));
          commit();
        } catch {
          // Dismissed with Escape, which is not an error.
        }
      }}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-control-border bg-card well text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {children ?? <Pipette aria-hidden className="size-4" />}
    </motion.button>
  );
}

// ---------------------------------------------------------------------------
// Presets
// ---------------------------------------------------------------------------

/**
 * The selection ring hops between swatches over a low arc instead of sliding.
 * `arc` bends with distance, so a neighbour gets a few pixels of hop while a jump
 * across the row clears the space between them — the ring reads as one object
 * moving rather than a second swatch lighting up.
 */
const PRESET_HOP = {
  ...spring.snappy,
  layout: { ...spring.snappy, path: arc({ strength: -0.3 }) },
};

export type ColorPickerPresetsProps = ComponentProps<"div">;

export function ColorPickerPresets({ className, children, ...props }: ColorPickerPresetsProps) {
  const { id } = usePickerContext("ColorPickerPresets");
  return (
    <div {...props} className={cn("flex flex-wrap gap-2", className)}>
      <LayoutGroup id={`${id}-presets`}>{children}</LayoutGroup>
    </div>
  );
}

export interface ColorPickerPresetProps extends Omit<
  ComponentProps<"button">,
  "value" | "children" | "type"
> {
  /** The hex this preset applies. */
  value: string;
  /** Accessible colour name. Defaults to the hex. */
  label?: string;
}

export function ColorPickerPreset({
  value,
  label,
  className,
  onClick,
  ...props
}: ColorPickerPresetProps) {
  const { hsva, hex, update, commit, disabled } = usePickerContext("ColorPickerPreset");
  const reduce = useReducedMotion();
  const parsed = parseHex(value);
  const normalized = parsed ? formatHex(parsed) : value;
  const selected = normalized === hex;

  return (
    <motion.button
      {...(props as ComponentProps<typeof motion.button>)}
      type="button"
      disabled={disabled}
      aria-label={label ?? normalized}
      aria-pressed={selected}
      whileTap={reduce || disabled ? undefined : { scale: 0.88 }}
      transition={spring.snappy}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || !parsed) return;
        update(rgbaToHsva(parsed, hsva));
        commit();
      }}
      className={cn(
        "relative size-6 shrink-0 rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground disabled:cursor-not-allowed",
        className,
      )}
    >
      {selected ? (
        <motion.span
          aria-hidden
          layoutId={reduce ? undefined : "color-picker-preset"}
          initial={false}
          transition={PRESET_HOP}
          className="pointer-events-none absolute -inset-[3px] rounded-full border-2 border-foreground/70"
        />
      ) : null}
      <span
        aria-hidden
        className="absolute inset-0 overflow-hidden rounded-full"
        style={{ background: CHECKERBOARD }}
      >
        <span
          className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/10"
          style={{ backgroundColor: normalized }}
        />
      </span>
    </motion.button>
  );
}

// ---------------------------------------------------------------------------
// Trigger
// ---------------------------------------------------------------------------

export interface ColorPickerTriggerProps extends Omit<ComponentProps<"button">, "type"> {
  /** Replaces the hex label beside the chip. */
  children?: ReactNode;
}

/**
 * The hex beside the chip, sized to whole characters.
 *
 * A mono font makes every digit the same width, so `7ch` and `9ch` are the exact
 * widths of an opaque and a translucent hex. Animating between two known lengths
 * is a plain CSS transition — no measuring, no observer, nothing to get out of
 * step on a re-render.
 */
function TriggerLabel({ hex }: { hex: string }) {
  const hasAlpha = hex.length === 9;
  return (
    <span
      className="inline-block overflow-hidden text-left font-mono uppercase tabular-nums transition-[width] duration-standard ease-standard"
      style={{ width: hasAlpha ? "9ch" : "7ch" }}
    >
      {hex.slice(0, 7)}
      <span
        className={cn(
          "text-muted-foreground transition-opacity duration-fast",
          hasAlpha ? "opacity-100" : "opacity-0",
        )}
      >
        {hex.slice(7) || "00"}
      </span>
    </span>
  );
}

/** Opens the panel. Its colour chip previews the value the panel edits. */
export function ColorPickerTrigger({
  className,
  children,
  onClick,
  ...props
}: ColorPickerTriggerProps) {
  const { hex, disabled } = usePickerContext("ColorPickerTrigger");
  return (
    <PopoverPrimitive.Trigger
      {...(props as ComponentProps<typeof PopoverPrimitive.Trigger>)}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event as unknown as React.MouseEvent<HTMLButtonElement>);
      }}
      className={cn(
        "inline-flex h-10 w-fit items-center gap-2.5 rounded-full border border-control-border bg-card pr-4 pl-2 text-body-2-regular text-foreground outline-none hover:border-control-border-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      <span
        aria-hidden
        className="relative block size-6 shrink-0 overflow-hidden rounded-full"
        style={{ background: CHECKERBOARD }}
      >
        <span
          className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/10"
          style={{ backgroundColor: hex }}
        />
      </span>
      {children ?? <TriggerLabel hex={hex} />}
    </PopoverPrimitive.Trigger>
  );
}

// ---------------------------------------------------------------------------
// Panel
// ---------------------------------------------------------------------------

export interface ColorPickerContentProps
  extends
    ComponentProps<typeof PopoverPrimitive.Popup>,
    Pick<ComponentProps<typeof PopoverPrimitive.Positioner>, "side" | "sideOffset" | "align"> {}

/**
 * The panel, on the house popover surface.
 *
 * Positioning, outside-press, Escape and focus return all come from Base UI's
 * Popover rather than a hand-rolled absolute box — the same parts a `Popover`
 * uses, so a picker behaves like every other floating surface in the library.
 */
export function ColorPickerContent({
  className,
  children,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  ...props
}: ColorPickerContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        className="z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="color-picker-content"
          className={cn(
            "z-50 flex w-72 origin-(--transform-origin) flex-col gap-3 rounded-xl floating p-3 text-popover-foreground",
            "transition-[opacity,scale,filter] duration-fast ease-entrance data-[ending-style]:ease-exit data-[ending-style]:scale-96 data-[ending-style]:opacity-0 data-[ending-style]:blur-[3px] data-[starting-style]:scale-96 data-[starting-style]:opacity-0 data-[starting-style]:blur-[3px]",
            className,
          )}
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}
