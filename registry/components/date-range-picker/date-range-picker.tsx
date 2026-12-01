"use client";

import { CalendarDays } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "../button/button";
import { Calendar } from "../calendar/calendar";
import type { DateRange } from "../calendar/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { TextMorph } from "../text-morph/text-morph";
import { cn } from "../../lib/cn";

export type { DateRange };

export interface DateRangePreset {
  label: string;
  range: DateRange;
}

export interface DateRangePickerProps {
  /** The range, for controlled use. `null` is no range; leave it out to go uncontrolled. */
  value?: DateRange | null;
  /** The starting range when uncontrolled. */
  defaultValue?: DateRange | null;
  /** Called with the new range, or `null` when it is cleared. */
  onValueChange?: (range: DateRange | null) => void;
  /** Quick picks under the calendar: "Last 7 days", "This month". */
  presets?: readonly DateRangePreset[];
  /** Trigger text while nothing is picked. */
  placeholder?: string;
  /** Names the trigger and the calendar for assistive technology. */
  label?: string;
  min?: Date;
  max?: Date;
  /** Return true for any date that cannot be picked. */
  isDisabled?: (date: Date) => boolean;
  /** Refuse a range with a disabled day inside it, as for a booking. */
  contiguous?: boolean;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1;
  locale?: string;
  /** Close once a range is complete or a preset is picked. Off by default. */
  closeOnSelect?: boolean;
  disabled?: boolean;
  className?: string;
}

const DAY_MS = 86_400_000;
const sameDay = (a?: Date, b?: Date) => !!a && !!b && a.toDateString() === b.toDateString();

/**
 * A button that opens a calendar for a date range.
 *
 * The trigger says the range in words — the start's year dropped when both ends
 * share one — and morphs between values rather than snapping, so the button
 * beside it never jumps. Inside: the calendar, the day count, Clear and Done,
 * and any presets. Opening it puts focus on the selected day (or today), so the
 * arrow keys work at once; closing returns focus to the trigger.
 *
 * Composed from Forme's own `Popover`, `Button` and `Calendar`, so each piece
 * can be used alone and nothing here needs a provider.
 */
export function DateRangePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  presets = [],
  placeholder = "Pick a date range",
  label = "Date range",
  min,
  max,
  isDisabled,
  contiguous,
  weekStartsOn,
  locale = "en-US",
  closeOnSelect = false,
  disabled,
  className,
}: DateRangePickerProps) {
  const [internal, setInternal] = useState<DateRange | null>(defaultValue ?? null);
  // `null` is a value — no range — so only a missing prop means uncontrolled.
  const value = (valueProp === undefined ? internal : valueProp) ?? undefined;
  const [open, setOpen] = useState(false);
  const popup = useRef<HTMLDivElement>(null);

  function change(next: DateRange | null) {
    if (valueProp === undefined) setInternal(next);
    onValueChange?.(next);
  }

  const short = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  const full = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" });
  const summary = !value
    ? placeholder
    : !value.to
      ? `${full.format(value.from)} – …`
      : sameDay(value.from, value.to)
        ? full.format(value.from)
        : `${(value.from.getFullYear() === value.to.getFullYear() ? short : full).format(value.from)} – ${full.format(value.to)}`;

  // Local midnights are 23 or 25 hours apart across a clock change; rounding
  // keeps the count honest.
  const days = value?.to ? Math.round((value.to.getTime() - value.from.getTime()) / DAY_MS) + 1 : 0;
  const status = days
    ? `${days} ${days === 1 ? "day" : "days"}`
    : value
      ? "Pick an end date"
      : "Pick a start date";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="secondary"
          leadingIcon={CalendarDays}
          disabled={disabled}
          aria-label={`${label}: ${summary}`}
          className={cn("max-w-full justify-start", !value && "text-muted-foreground", className)}
        >
          <TextMorph className="tabular-nums">{summary}</TextMorph>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        ref={popup}
        aria-label={label}
        // Focus lands on the day the arrow keys should start from. The calendar
        // never takes focus by itself — inline, that would steal the page's —
        // so the popover asks for it.
        initialFocus={() =>
          popup.current?.querySelector<HTMLElement>('[role="grid"]:not([inert]) [tabindex="0"]') ??
          true
        }
        // The calendar's own width, never wider than a phone minus its margins.
        className="w-auto max-w-[calc(100vw-1.5rem)] p-3"
      >
        <Calendar
          mode="range"
          selected={value}
          onSelect={(range) => {
            change(range);
            if (closeOnSelect && range.to) setOpen(false);
          }}
          min={min}
          max={max}
          isDisabled={isDisabled}
          contiguous={contiguous}
          weekStartsOn={weekStartsOn}
          locale={locale}
          className="w-[18rem] max-w-full"
        />

        <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
          <p
            aria-live="polite"
            className="text-caption-1-regular text-muted-foreground tabular-nums"
          >
            {status}
          </p>
          <div className="ms-auto flex gap-1">
            <Button variant="ghost" size="small" disabled={!value} onClick={() => change(null)}>
              Clear
            </Button>
            <Button size="small" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </div>

        {presets.length ? (
          <div role="group" aria-label="Presets" className="mt-3 flex flex-wrap gap-1.5">
            {presets.map((preset) => {
              const active =
                sameDay(value?.from, preset.range.from) && sameDay(value?.to, preset.range.to);
              return (
                <Button
                  key={preset.label}
                  size="xs"
                  variant={active ? "primary" : "secondary"}
                  aria-pressed={active}
                  onClick={() => {
                    change(preset.range);
                    if (closeOnSelect) setOpen(false);
                  }}
                >
                  {preset.label}
                </Button>
              );
            })}
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
