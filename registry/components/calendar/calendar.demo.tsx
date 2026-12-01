"use client";

import { useState } from "react";

import { Calendar } from "./calendar";
import type { DateRange } from "./calendar";

const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function CalendarDemo() {
  const [today] = useState(() => new Date());
  const [date, setDate] = useState<Date>(today);
  const [range, setRange] = useState<DateRange>({
    from: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3),
    to: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 8),
  });

  return (
    <div className="flex flex-wrap gap-6">
      <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
        <Calendar selected={date} onSelect={setDate} weekStartsOn={1} />
        <p className="mt-3 border-t border-border pt-3 text-caption-1-regular text-muted-foreground">
          Due {fmt.format(date)}
        </p>
      </div>
      <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
        <Calendar
          mode="range"
          selected={range}
          onSelect={setRange}
          min={today}
          isDisabled={(day) => day.getDay() === 0 || day.getDay() === 6}
        />
        <p className="mt-3 border-t border-border pt-3 text-caption-1-regular text-muted-foreground">
          {range.to
            ? `${fmt.format(range.from)} – ${fmt.format(range.to)} · weekdays only`
            : `From ${fmt.format(range.from)}, pick an end date`}
        </p>
      </div>
    </div>
  );
}
