"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

export interface NumberTickerProps extends Omit<ComponentProps<"span">, "children"> {
  value: number;
  /** Where the first count starts. Later changes count from the previous value. */
  from?: number;
  /** Milliseconds. Long enough to be read as counting, short enough not to wait for. */
  duration?: number;
  format?: Intl.NumberFormatOptions;
  locale?: Intl.LocalesArgument;
}

/**
 * A number that counts to its value the first time it scrolls into view, and
 * from its old value to its new one on every change after that.
 *
 * Motion with a job: a figure that moves draws the eye to the one number on the
 * screen that just changed. The animated digits are hidden from assistive
 * technology and the final value is rendered for it once, so a screen reader
 * never hears thirty intermediate numbers. Reduced motion skips straight to the
 * value. Plain `requestAnimationFrame`, no animation library.
 */
export function NumberTicker({
  value,
  from = 0,
  duration = 1200,
  format,
  locale = "en-US",
  className,
  ...props
}: NumberTickerProps) {
  const formatter = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(from);
  const [display, setDisplay] = useState(from);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const start = shown.current;
    if (start === value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = value;
      setDisplay(value);
      return;
    }

    let frame = 0;
    const began = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - began) / duration);
      // easeOutExpo: fast through the digits that do not matter, slow on the
      // ones that do.
      const eased = t === 1 ? 1 : 1 - 2 ** (-10 * t);
      const next = start + (value - start) * eased;
      shown.current = next;
      setDisplay(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, visible, duration]);

  // Intermediate frames keep the final value's precision, so "$12,426.50" does
  // not flicker between one and two decimals on the way there. A percent is
  // formatted from a fraction, so it needs two more digits than it shows.
  const decimals =
    (format?.maximumFractionDigits ?? (Number.isInteger(value) ? 0 : 2)) +
    (format?.style === "percent" ? 2 : 0);
  const rounded = Number(display.toFixed(decimals));

  return (
    <span
      ref={ref}
      data-slot="number-ticker"
      className={cn("inline-block tabular-nums", className)}
      {...props}
    >
      <span aria-hidden>{formatter.format(rounded)}</span>
      <span className="sr-only">{formatter.format(value)}</span>
    </span>
  );
}
