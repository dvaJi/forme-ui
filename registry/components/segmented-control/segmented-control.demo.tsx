"use client";

import { Columns3, List, Rows3 } from "lucide-react";
import { useState } from "react";

import { SegmentedControl } from "./segmented-control";

export function SegmentedControlDemo() {
  const [range, setRange] = useState("week");

  return (
    <div className="flex flex-col items-start gap-5">
      <SegmentedControl
        label="Date range"
        value={range}
        onValueChange={setRange}
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
          { value: "year", label: "Year" },
        ]}
      />
      <SegmentedControl
        label="Layout"
        size="sm"
        options={[
          { value: "list", label: <List aria-hidden />, "aria-label": "List" },
          { value: "board", label: <Columns3 aria-hidden />, "aria-label": "Board" },
          { value: "table", label: <Rows3 aria-hidden />, "aria-label": "Table" },
        ]}
      />
      <p className="text-caption-1-regular text-muted-foreground">Showing this {range}.</p>
    </div>
  );
}
