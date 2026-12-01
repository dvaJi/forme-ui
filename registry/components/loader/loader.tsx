import type { CSSProperties, ReactNode } from "react";

import { cn } from "../../lib/cn";

export type LoaderVariant =
  | "ring"
  | "dots"
  | "bars"
  | "wave"
  | "orbit"
  | "braille"
  | "infinity"
  | "sparkle";

export interface LoaderProps {
  variant?: LoaderVariant;
  /**
   * Announced to screen readers. Pass `""` when a visible label beside the
   * loader already says what is happening, so it is not read twice.
   */
  label?: string;
  /** Size in pixels. Without it the loader is 1em, so it matches the text around it. */
  size?: number;
  className?: string;
}

/**
 * Something is happening; here is the shape of the wait.
 *
 * Pure CSS in a server component: no state, no timers, no JavaScript shipped.
 * Every variant is drawn in `em` and in `currentColor`, so it sizes and colours
 * itself from wherever it sits — inside a button, beside a label, or alone with
 * a `size`. Under reduced motion each one settles into a legible still frame
 * rather than disappearing.
 */
export function Loader({ variant = "ring", label = "Loading", size, className }: LoaderProps) {
  const Visual = visuals[variant];
  return (
    <span
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
      data-slot="loader"
      data-variant={variant}
      className={cn("inline-flex shrink-0 items-center justify-center leading-none", className)}
      style={size ? { fontSize: size } : undefined}
    >
      <Visual />
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}

function Ring() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className="size-[1em] animate-spin [animation-duration:0.8s]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <circle cx="8" cy="8" r="6.5" opacity="0.2" />
      <path d="M8 1.5a6.5 6.5 0 0 1 6.5 6.5" strokeLinecap="round" />
    </svg>
  );
}

function Dots() {
  return (
    <span aria-hidden className="flex items-center gap-[0.12em]">
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className="size-[0.22em] animate-[loader-rise_1s_var(--ease-standard)_infinite] rounded-full bg-current"
          style={{ animationDelay: `${index * 0.15}s` }}
        />
      ))}
    </span>
  );
}

// The still frame's heights, so a frozen equaliser is not four equal bars.
const BAR_REST = [0.5, 0.85, 1, 0.65];

function Bars() {
  return (
    <span aria-hidden className="flex h-[1em] items-center gap-[0.1em]">
      {BAR_REST.map((rest, index) => (
        <span
          key={index}
          className="h-[0.8em] w-[0.14em] animate-[loader-bar_0.9s_ease-in-out_infinite] rounded-full bg-current"
          style={{ scale: `1 ${rest}`, animationDelay: `${-0.9 + index * 0.12}s` }}
        />
      ))}
    </span>
  );
}

const GRID_DURATION = 1.1;
const TRAIL = 0.45;

/** Opacity of a cell `progress` (0–1) along the pattern, for the still frame at mid-cycle. */
function restOpacity(progress: number) {
  const behind = (0.6 - progress + 1) % 1;
  return Math.max(0.15, 1 - behind / TRAIL);
}

/** A 3×3 grid of cells, each lit at its own point in the cycle. */
function Grid({ progress }: { progress: (index: number) => number | null }) {
  return (
    <span aria-hidden className="grid grid-cols-[repeat(3,0.26em)] gap-[0.11em]">
      {Array.from({ length: 9 }, (_, index) => {
        const at = progress(index);
        const style: CSSProperties =
          at === null
            ? { opacity: 0.15 }
            : {
                opacity: restOpacity(at),
                // Negative, so the pattern is already moving on the first frame.
                animationDelay: `${(at - 1) * GRID_DURATION}s`,
              };
        return (
          <span
            key={index}
            className={cn(
              "size-[0.26em] rounded-[1px] bg-current",
              at !== null && "animate-[loader-cell_1.1s_linear_infinite]",
            )}
            style={style}
          />
        );
      })}
    </span>
  );
}

// A front crossing the grid corner to corner, compressed below 1 so the wrap
// reads as the front leaving and re-entering rather than jumping.
const waveProgress = (index: number) => (((index % 3) + Math.floor(index / 3)) / 4) * 0.75;

// The outer ring, clockwise from the top-left; the centre stays dim.
const ORBIT = [0, 1, 2, 5, 8, 7, 6, 3];
const orbitProgress = (index: number) => {
  const order = ORBIT.indexOf(index);
  return order === -1 ? null : order / ORBIT.length;
};

const BRAILLE = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

function Braille() {
  return (
    <span aria-hidden className="block h-[1em] w-[1em] overflow-hidden font-mono">
      {/* A strip of frames stepped through one at a time: a terminal spinner in CSS. */}
      <span className="flex animate-[loader-glyph_0.8s_steps(10)_infinite] flex-col">
        {BRAILLE.map((glyph) => (
          <span key={glyph} className="h-[1em] text-center leading-[1em]">
            {glyph}
          </span>
        ))}
      </span>
    </span>
  );
}

const FIGURE_EIGHT = "M28 14C33 5 47 5 47 14C47 23 33 23 28 14C23 5 9 5 9 14C9 23 23 23 28 14Z";

function FigureEight() {
  return (
    <svg
      viewBox="6 2 44 24"
      aria-hidden
      className="h-[1em] w-[1.8em]"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
    >
      <path d={FIGURE_EIGHT} opacity="0.15" />
      <path
        d={FIGURE_EIGHT}
        pathLength={100}
        strokeDasharray="22 78"
        strokeLinecap="round"
        className="animate-[loader-comet_1.4s_linear_infinite]"
      />
    </svg>
  );
}

const STAR = "M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z";
const STARS = [
  { x: 50, y: 52, size: 0.7, rest: 1 },
  { x: 16, y: 18, size: 0.38, rest: 0.4 },
  { x: 86, y: 22, size: 0.3, rest: 0.7 },
  { x: 80, y: 84, size: 0.34, rest: 0.3 },
];

function Sparkle() {
  return (
    <span aria-hidden className="relative block size-[1em]">
      {STARS.map((star, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          className="absolute -translate-1/2 animate-[loader-twinkle_1.4s_ease-in-out_infinite]"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}em`,
            height: `${star.size}em`,
            opacity: star.rest,
            animationDelay: `${(index * -1.4) / STARS.length}s`,
          }}
        >
          <path d={STAR} fill="currentColor" />
        </svg>
      ))}
    </span>
  );
}

const visuals = {
  ring: Ring,
  dots: Dots,
  bars: Bars,
  wave: () => <Grid progress={waveProgress} />,
  orbit: () => <Grid progress={orbitProgress} />,
  braille: Braille,
  infinity: FigureEight,
  sparkle: Sparkle,
} satisfies Record<LoaderVariant, () => ReactNode>;
