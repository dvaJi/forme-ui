"use client";

import { useState } from "react";

import { DateRangePicker } from "./date-range-picker";
import type { DateRange, DateRangePreset } from "./date-range-picker";

const day = (base: Date, offset: number) =>
  new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);

export function DateRangePickerDemo() {
  // Built on mount, never at module scope: "today" on the server is not today
  // in the reader's browser, and the mismatch would break hydration.
  const [setup] = useState(() => {
    const today = new Date();
    const presets: DateRangePreset[] = [
      { label: "Last 7 days", range: { from: day(today, -6), to: today } },
      { label: "Last 30 days", range: { from: day(today, -29), to: today } },
      {
        label: "This month",
        range: {
          from: new Date(today.getFullYear(), today.getMonth(), 1),
          to: new Date(today.getFullYear(), today.getMonth() + 1, 0),
        },
      },
    ];
    return { today, presets };
  });
  const [range, setRange] = useState<DateRange | null>({
    from: day(setup.today, -6),
    to: setup.today,
  });

  return (
    <div className="flex flex-col items-start gap-6">
      <DateRangePicker
        label="Report period"
        value={range}
        onValueChange={setRange}
        presets={setup.presets}
        max={setup.today}
        weekStartsOn={1}
      />

      <DateRangePicker
        label="Stay"
        placeholder="Check-in – check-out"
        min={setup.today}
        // A booked stretch the stay can't cross: `contiguous` refuses a range
        // over it rather than quietly including it.
        isDisabled={(date) => {
          const offset = Math.round((date.getTime() - setup.today.getTime()) / 86_400_000);
          return offset >= 9 && offset <= 11;
        }}
        contiguous
        closeOnSelect
      />
    </div>
  );
}
