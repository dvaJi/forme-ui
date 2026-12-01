"use client";

import { useId, useState } from "react";
import type { ReactNode, TextareaHTMLAttributes } from "react";

import { cn } from "../../lib/cn";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  description?: ReactNode;
  error?: string;
  /** Shows a live count against `maxLength`, which turns amber at 90%. */
  showCount?: boolean;
}

/**
 * A multi-line field that grows with its content.
 *
 * The growing is `field-sizing: content`, one CSS property, rather than the usual
 * effect that measures `scrollHeight` on every keystroke. Browsers without it
 * fall back to a normal resizable textarea, which is a fine thing to fall back
 * to. `min-h` and `max-h` bound it, and past the max it scrolls.
 */
export function Textarea({
  label,
  description,
  error,
  showCount,
  maxLength,
  className,
  id,
  value,
  defaultValue,
  onChange,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const [length, setLength] = useState(String(value ?? defaultValue ?? "").length);
  const count = value !== undefined ? String(value).length : length;
  const near = maxLength ? count >= maxLength * 0.9 : false;
  const describedBy = error
    ? `${fieldId}-error`
    : description
      ? `${fieldId}-description`
      : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-body-medium">
        {label}
      </label>
      <textarea
        id={fieldId}
        data-slot="textarea"
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => {
          setLength(event.target.value.length);
          onChange?.(event);
        }}
        className={cn(
          "field-sizing-content max-h-64 min-h-20 w-full resize-y rounded-md border border-control-border bg-card well px-3 py-2 text-body-regular text-foreground placeholder:text-text-disabled hover:border-control-border-hover focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
          className,
        )}
        {...props}
      />
      <div className="flex items-start justify-between gap-3">
        {error ? (
          <p
            id={`${fieldId}-error`}
            role="alert"
            className="text-caption-1-regular text-destructive"
          >
            {error}
          </p>
        ) : description ? (
          <p id={`${fieldId}-description`} className="text-caption-1-regular text-muted-foreground">
            {description}
          </p>
        ) : (
          <span />
        )}
        {showCount && maxLength ? (
          // Not live: announcing every keystroke's count would drown out what is typed.
          <p
            className={cn(
              "shrink-0 text-caption-1-regular tabular-nums",
              near ? "text-warning" : "text-muted-foreground",
            )}
          >
            {count}/{maxLength}
          </p>
        ) : null}
      </div>
    </div>
  );
}
