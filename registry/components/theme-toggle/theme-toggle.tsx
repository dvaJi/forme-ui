"use client";

import { useId, useSyncExternalStore } from "react";
import type { ButtonHTMLAttributes, MouseEvent } from "react";

import { cn } from "../../lib/cn";

export type Theme = "light" | "dark";

/**
 * How the new theme arrives.
 *
 * circle  — a crisp circle grows from the button to the farthest corner
 * soft    — the same circle with a feathered edge, like light spilling out
 * shutter — a band opens from the button's row, up and down at once
 * none    — the theme changes on the frame you click
 */
export type ThemeReveal = "circle" | "soft" | "shutter" | "none";

const STORAGE_KEY = "forme-theme";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Applies a theme, revealed from a point on the screen with a View Transition.
 * Exported so a menu item or a keyboard shortcut can switch the theme with the
 * same reveal as the button.
 *
 * The new page is snapshotted once and wiped over the old one, rather than
 * fading every colour at once, which needs `transition` on every element and
 * reads as a flicker. The geometry is measured, not guessed: the circle's
 * final radius is the distance from the origin to the farthest corner, so it
 * never ends early or overshoots for half its duration. Where the API is
 * missing, or the reader prefers reduced motion, the theme simply changes.
 */
export function setTheme(
  theme: Theme,
  { from, reveal = "circle" }: { from?: { x: number; y: number }; reveal?: ThemeReveal } = {},
) {
  const root = document.documentElement;
  const apply = () => {
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage can be disabled; the toggle still works for this visit.
    }
  };

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reveal === "none" || reduced || !document.startViewTransition) {
    apply();
    return;
  }

  const { innerWidth: width, innerHeight: height } = window;
  const x = from?.x ?? width / 2;
  const y = from?.y ?? height / 2;
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const target = { pseudoElement: "::view-transition-new(root)", easing: EASE };

  root.dataset.themeReveal = "";
  const transition = document.startViewTransition(apply);
  void (async () => {
    try {
      await transition.ready;
    } catch {
      return; // An interrupted transition has already applied the theme.
    }
    if (reveal === "circle") {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { ...target, duration: 500 },
      );
    } else if (reveal === "soft") {
      // A radial mask, opaque to 70% of its radius and fading to the edge.
      // Sized so the opaque part, not the feather, reaches the last corner.
      const size = (radius * 2) / 0.7;
      const mask = "radial-gradient(closest-side, black 70%, transparent)";
      root.animate(
        {
          maskImage: [mask, mask],
          maskRepeat: ["no-repeat", "no-repeat"],
          maskSize: ["0px 0px", `${size}px ${size}px`],
          maskPosition: [`${x}px ${y}px`, `${x - size / 2}px ${y - size / 2}px`],
        },
        { ...target, duration: 700 },
      );
    } else {
      root.animate(
        { clipPath: [`inset(${y}px 0 ${height - y}px 0)`, "inset(0 0 0 0)"] },
        { ...target, duration: 550 },
      );
    }
  })();
  void transition.finished.finally(() => delete root.dataset.themeReveal);
}

/** Reads the current theme. Only meaningful in the browser. */
export function getTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

export interface ThemeToggleProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "onChange"
> {
  reveal?: ThemeReveal;
  /** Called with the new theme, e.g. to save it to an account. */
  onChange?: (theme: Theme) => void;
}

/**
 * Switches between the light and dark theme: a sun that sets into a crescent
 * moon, and a reveal of the new theme that grows out of the button.
 *
 * It owns the `.dark` class on `<html>`, which is what Forme's tokens switch
 * on, and remembers the choice. Put `themeScript` in the document head so the
 * stored theme is applied before the first paint.
 *
 * The icon is drawn by CSS from that class, not from React state, so the
 * button renders the same on the server and the client with no mounted check
 * and no flash of the wrong icon. It is a toggle button named "Dark mode",
 * pressed when dark is on.
 */
export function ThemeToggle({
  reveal = "circle",
  onChange,
  className,
  onClick,
  ...props
}: ThemeToggleProps) {
  // Undefined during server rendering, so the pressed state is never guessed.
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => undefined,
  );

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const box = event.currentTarget.getBoundingClientRect();
    const next = getTheme() === "dark" ? "light" : "dark";
    setTheme(next, { reveal, from: { x: box.left + box.width / 2, y: box.top + box.height / 2 } });
    onChange?.(next);
  }

  return (
    <button
      type="button"
      aria-label="Dark mode"
      aria-pressed={dark}
      data-slot="theme-toggle"
      onClick={toggle}
      className={cn(
        "grid size-8 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        className,
      )}
      {...props}
    >
      <SunMoon />
    </button>
  );
}

// One shape becomes the other: the disc grows, an eclipse slides across it to
// leave a crescent, and the rays turn and fold into the centre. All of it is
// geometry keyed off `.dark`, so it runs on the same frame as the class.
const motion = "transition-[scale,rotate,translate,opacity] duration-enter ease-standard";
const RAYS = Array.from({ length: 8 }, (_, index) => (index * Math.PI) / 4);

function SunMoon() {
  const mask = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <mask id={mask}>
        <rect width="24" height="24" fill="white" />
        <circle
          cx="17"
          cy="7"
          r="7"
          fill="black"
          className={cn(motion, "translate-x-[8px] -translate-y-[8px] dark:translate-0")}
        />
      </mask>
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill="currentColor"
        mask={`url(#${mask})`}
        className={cn(motion, "origin-center scale-[0.5] [transform-box:fill-box] dark:scale-100")}
      />
      <g
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className={cn(
          motion,
          "origin-center [transform-box:fill-box] dark:scale-50 dark:-rotate-90 dark:opacity-0",
        )}
      >
        {RAYS.map((angle) => (
          <line
            key={angle}
            x1={12 + Math.cos(angle) * 7.5}
            y1={12 + Math.sin(angle) * 7.5}
            x2={12 + Math.cos(angle) * 9.5}
            y2={12 + Math.sin(angle) * 9.5}
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * Applies the stored theme, or the system's, before the first paint. Render it
 * in the document head: `<script dangerouslySetInnerHTML={{ __html: themeScript }} />`.
 */
export const themeScript = `(function(){try{var s=localStorage.getItem(${JSON.stringify(STORAGE_KEY)});var d=s?s==="dark":matchMedia("(prefers-color-scheme: dark)").matches;var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(e){}})();`;
