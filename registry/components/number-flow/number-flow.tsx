"use client";

import { useMemo } from "react";
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";

export interface NumberFlowProps extends Omit<ComponentProps<"span">, "children"> {
  /** The number to show. Not needed when `text` is given. */
  value?: number;
  format?: Intl.NumberFormatOptions;
  locale?: Intl.LocalesArgument;
  /**
   * A preformatted string to roll instead of formatting `value`.
   *
   * Use it when the text is not an Intl number — `60%`, `9:00`, `3.2×`. The
   * digits inside it roll; every other character stays where it is.
   */
  text?: string;
  /** Column transition in ms. Defaults to 700; a slider readout wants less. */
  duration?: number;
}

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * A number whose digits roll like an odometer when it changes.
 *
 * Each digit is a column of 0–9 that slides to its value, so 1,289 → 1,312 rolls
 * the hundreds, tens and units at once while the thousands sit still: the eye
 * goes straight to what changed. Formatting comes from `Intl.formatToParts`, so
 * currency signs, separators and compact suffixes stay in place and only digits
 * move; pass `text` for a format Intl cannot express. Columns are keyed from the
 * right, so a number gaining a digit grows on the left as it should.
 *
 * The rolling digits are hidden from assistive technology and the formatted
 * value is rendered once for it. Reduced motion makes the roll a cut.
 */
export function NumberFlow({
  value,
  format,
  locale = "en-US",
  text,
  duration = 700,
  className,
  ...props
}: NumberFlowProps) {
  const formatter = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  const formatted = text ?? formatter.format(value ?? 0);
  const characters =
    text === undefined
      ? formatter
          .formatToParts(value ?? 0)
          .flatMap((part) =>
            part.type === "integer" || part.type === "fraction"
              ? [...part.value].map((char) => ({ char, digit: true }))
              : [...part.value].map((char) => ({ char, digit: false })),
          )
      : [...text].map((char) => ({ char, digit: char >= "0" && char <= "9" }));

  return (
    <span
      data-slot="number-flow"
      className={cn("relative inline-flex tabular-nums", className)}
      {...props}
    >
      {/* Baseline-aligned, so digits and separators sit on one line with the
          text around them. */}
      <span aria-hidden className="inline-flex items-baseline">
        {characters.map((entry, index) => {
          const key = characters.length - index;
          if (!entry.digit) {
            return (
              <span key={`s${key}-${entry.char}`} className="inline-block">
                {entry.char}
              </span>
            );
          }
          const digit = Number(entry.char);
          return (
            <span
              key={`d${key}`}
              // Clipped with `clip-path`, not `overflow: hidden`: an inline
              // block with hidden overflow takes its baseline from its bottom
              // edge, which lifts every digit above the text beside it.
              className="relative inline-block h-[1.15em] w-[1ch] leading-[1.15em] [clip-path:inset(0)] animate-fade-in"
            >
              {/* In flow but unseen: it gives the column its baseline. */}
              <span className="invisible">{entry.char}</span>
              <span
                className="absolute inset-x-0 top-0 flex flex-col transition-transform ease-standard motion-reduce:transition-none"
                style={{
                  transform: `translateY(${-digit * 10}%)`,
                  transitionDuration: `${duration}ms`,
                }}
              >
                {DIGITS.map((d) => (
                  <span key={d} className="block h-[1.15em] text-center">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      <span className="sr-only">{formatted}</span>
    </span>
  );
}
