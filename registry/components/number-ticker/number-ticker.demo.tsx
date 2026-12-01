"use client";

import { useState } from "react";

import { Button } from "../button/button";
import { NumberTicker } from "./number-ticker";

const currency = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const percent = { style: "percent", maximumFractionDigits: 1 } as const;

export function NumberTickerDemo() {
  const [revenue, setRevenue] = useState(48_290);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-10">
        <div>
          <p className="text-caption-1-medium text-muted-foreground">Revenue</p>
          <NumberTicker
            value={revenue}
            format={currency}
            className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]"
          />
        </div>
        <div>
          <p className="text-caption-1-medium text-muted-foreground">Conversion</p>
          <NumberTicker
            value={0.0412}
            format={percent}
            className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]"
          />
        </div>
        <div>
          <p className="text-caption-1-medium text-muted-foreground">Deploys</p>
          <NumberTicker
            value={1284}
            className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]"
          />
        </div>
      </div>
      <Button
        size="small"
        variant="secondary"
        className="self-start"
        onClick={() => setRevenue((value) => value + Math.round(800 + Math.random() * 4200))}
      >
        Record a sale
      </Button>
    </div>
  );
}
