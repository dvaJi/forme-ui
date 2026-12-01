"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, ClipboardEvent, KeyboardEvent, MouseEvent } from "react";

import { cn } from "../../lib/cn";

export interface OtpInputProps {
  /** Number of characters. Six is the common case. */
  length?: number;
  /** Visible label. */
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called whenever the code becomes complete, including after a correction. Submit from here. */
  onComplete?: (value: string) => void;
  /** Digits only by default. Pass `"alphanumeric"` for codes like `A7K2QX`. */
  mode?: "numeric" | "alphanumeric";
  /** Draws a separator after this many characters, e.g. 3 for `123 456`. */
  groupSize?: number;
  /** Help text under the field. Replaced by `error` or a `success` message. */
  description?: string;
  /** Marks the code wrong: the boxes shake once and the message is announced. */
  error?: string;
  /** Marks the code accepted and draws a check. A string is shown as the message. */
  success?: boolean | string;
  /** Shows dots instead of the characters. */
  mask?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  name?: string;
  className?: string;
}

const strip = (text: string, mode: OtpInputProps["mode"]) =>
  mode === "alphanumeric" ? text.replace(/[^0-9a-z]/gi, "").toUpperCase() : text.replace(/\D/g, "");

/**
 * A one-time code field, drawn as one box per character.
 *
 * Underneath the boxes is a single real input that holds the whole code, which
 * is what makes it behave: typing, deleting, undo, an Android keyboard, an IME,
 * a paste and an SMS autofill all go through the browser's own editing, and a
 * screen reader hears one field with one value instead of six fragments. The
 * boxes are a picture of that input's value and selection.
 *
 * - A caret on a filled box selects that character, so typing overwrites it and
 *   Backspace clears it — the box you see active is the one that changes.
 * - Pasting a whole code replaces the field, wherever the caret was, and ignores
 *   spaces and dashes.
 * - Clicking a box past the end lands on the next empty one; no holes.
 * - `autocomplete="one-time-code"` lets iOS and Android offer the code from an SMS.
 * - It submits in a plain `<form>` under `name`.
 */
export function OtpInput({
  length = 6,
  label,
  value: controlled,
  defaultValue = "",
  onChange,
  onComplete,
  mode = "numeric",
  groupSize,
  description,
  error,
  success,
  mask = false,
  disabled,
  autoFocus,
  name,
  className,
}: OtpInputProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [uncontrolled, setUncontrolled] = useState(() =>
    strip(defaultValue, mode).slice(0, length),
  );
  const value = strip(controlled ?? uncontrolled, mode).slice(0, length);
  const [focused, setFocused] = useState(false);
  const [[start, end], setSelection] = useState<[number, number]>([0, 0]);
  const pointerFocus = useRef(false);

  const message = error ?? (typeof success === "string" ? success : description);
  const messageId = message ? `${id}-message` : undefined;

  // Shake once per new error. Imperative, so it replays even when the message is
  // the same as last time, and it never remounts the input under the caret.
  useEffect(() => {
    if (!error || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    row.current?.animate(
      {
        transform: [
          "none",
          "translateX(-6px)",
          "translateX(5px)",
          "translateX(-3px)",
          "translateX(2px)",
          "none",
        ],
      },
      { duration: 400, easing: "cubic-bezier(.22,1,.36,1)" },
    );
  }, [error]);

  function commit(next: string) {
    if (next === value) return;
    if (controlled === undefined) setUncontrolled(next);
    onChange?.(next);
    if (next.length === length) onComplete?.(next);
  }

  /** Reads the input's selection into state, turning a caret on a filled box into a selection of it. */
  function sync() {
    const element = input.current;
    if (!element) return;
    let from = element.selectionStart ?? 0;
    let to = element.selectionEnd ?? from;
    if (from === to) {
      const size = element.value.length;
      if (from < size) to = from + 1;
      else if (size === length && size > 0) [from, to] = [length - 1, length];
      if (to !== from) element.setSelectionRange(from, to);
    }
    setSelection([from, to]);
  }

  function place(caret: number) {
    input.current?.setSelectionRange(caret, caret);
    sync();
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    const element = event.currentTarget;
    const raw = element.value;
    const next = strip(raw, mode).slice(0, length);
    // Where the caret belongs once rejected characters are gone. Applied after
    // React has written the cleaned value back, which would otherwise send the
    // caret to the end.
    const caret = Math.min(
      strip(raw.slice(0, element.selectionStart ?? raw.length), mode).length,
      next.length,
    );
    commit(next);
    requestAnimationFrame(() => {
      if (document.activeElement === element) place(caret);
    });
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = strip(event.clipboardData.getData("text"), mode);
    // A partial paste is inserted at the caret by the browser; a whole code
    // replaces the field, because that is always what it means.
    if (pasted.length < length) return;
    event.preventDefault();
    commit(pasted.slice(0, length));
    requestAnimationFrame(() => place(length));
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
    // Native arrows would collapse the one-character selection and stall on it.
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowLeft" ? -1 : 1;
    place(Math.max(0, Math.min(start + step, value.length, length - 1)));
  }

  function onMouseDown(event: MouseEvent<HTMLInputElement>) {
    if (disabled) return;
    // The input's own text is invisible and not where the boxes are, so the
    // click is mapped to a box rather than left to place a native caret.
    event.preventDefault();
    const boxes = Array.from(row.current?.querySelectorAll("[data-slot=otp-box]") ?? []);
    const hit = boxes.findIndex((box) => event.clientX < box.getBoundingClientRect().right);
    pointerFocus.current = true;
    input.current?.focus();
    pointerFocus.current = false;
    place(Math.min(hit === -1 ? length - 1 : hit, value.length, length - 1));
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={`${id}-input`} className="text-body-medium text-foreground">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <div className="relative max-w-full">
          <div ref={row} aria-hidden className="flex items-center gap-2">
            {Array.from({ length }, (_, index) => {
              const char = value[index];
              const caret = focused && start === end && index === Math.min(start, length - 1);
              const selected = focused && start !== end && index >= start && index < end;
              const active = caret || (selected && end - start === 1);
              return (
                <span key={index} className="contents">
                  {groupSize && index > 0 && index % groupSize === 0 ? (
                    <span className="h-px w-2.5 shrink-0 bg-control-border-hover" />
                  ) : null}
                  <span
                    data-slot="otp-box"
                    className={cn(
                      "relative grid h-11 w-11 min-w-8 shrink place-items-center rounded-md border border-control-border bg-card well text-title-1-semibold text-foreground tnum",
                      char && "border-control-border-active",
                      selected && end - start > 1 && "bg-brand-subtle",
                      success && "border-success",
                      error && "border-destructive",
                      active && "border-ring ring-4 ring-brand-subtle",
                      active && error && "border-destructive ring-destructive-subtle",
                      disabled && "opacity-50",
                    )}
                  >
                    {char ? (
                      // Keyed on the character, so an overwrite replays the entrance.
                      <span
                        key={char}
                        className="animate-[enter-in_var(--duration-fast)_var(--ease-entrance)_both]"
                      >
                        {mask ? "•" : char}
                      </span>
                    ) : caret ? (
                      <span className="h-5 w-px animate-pulse-soft bg-foreground" />
                    ) : null}
                  </span>
                </span>
              );
            })}
          </div>
          <input
            ref={input}
            id={`${id}-input`}
            name={name}
            value={value}
            disabled={disabled}
            // oxlint-disable-next-line jsx-a11y/no-autofocus -- opt-in, for a screen that exists only to take the code
            autoFocus={autoFocus}
            inputMode={mode === "numeric" ? "numeric" : "text"}
            pattern={mode === "numeric" ? "[0-9]*" : "[0-9A-Za-z]*"}
            autoComplete="one-time-code"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={messageId}
            onChange={onInputChange}
            onPaste={onPaste}
            onKeyDown={onKeyDown}
            onMouseDown={onMouseDown}
            onSelect={sync}
            onFocus={() => {
              setFocused(true);
              // Tabbing in selects the whole value in most browsers; continue
              // from the end instead. A click has already placed the caret.
              if (!pointerFocus.current) {
                requestAnimationFrame(() => place(input.current?.value.length ?? 0));
              }
            }}
            onBlur={() => setFocused(false)}
            // Laid over the boxes and invisible: it owns focus, the keyboard,
            // paste and autofill. The active box draws the focus ring instead.
            // 16px so iOS does not zoom the page on focus. Selected text is
            // cleared too: browsers paint a selection in their own highlight
            // colour, which showed the real characters floating over the boxes.
            className="absolute inset-0 size-full cursor-text bg-transparent text-[16px] text-transparent caret-transparent outline-none selection:bg-transparent selection:text-transparent [-webkit-text-fill-color:transparent] disabled:cursor-not-allowed"
          />
        </div>
        {success ? (
          <svg viewBox="0 0 16 16" aria-hidden className="size-5 shrink-0 text-success">
            <path
              d="m3.5 8.5 3 3 6-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              className="animate-draw"
            />
          </svg>
        ) : null}
      </div>
      {message ? (
        <p
          id={messageId}
          role={error ? "alert" : undefined}
          aria-live={error ? undefined : "polite"}
          className={cn(
            "text-caption-1-regular",
            error ? "text-destructive" : success ? "text-success-strong" : "text-muted-foreground",
          )}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
