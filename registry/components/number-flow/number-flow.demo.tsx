"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "../button/button";
import { NumberFlow } from "./number-flow";

const usd = { style: "currency", currency: "USD" } as const;

export function NumberFlowDemo() {
  const [seats, setSeats] = useState(12);
  const price = 24;

  return (
    <div className="flex w-full max-w-sm flex-col gap-5 rounded-xl border border-border bg-card p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-body-medium">Seats</p>
          <p className="text-caption-1-regular text-muted-foreground">$24 per seat, monthly</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="small"
            variant="secondary"
            iconOnly
            leadingIcon={Minus}
            aria-label="Remove a seat"
            disabled={seats <= 1}
            onClick={() => setSeats((count) => count - 1)}
          />
          <NumberFlow value={seats} className="w-8 justify-center text-title-1-semibold" />
          <Button
            size="small"
            variant="secondary"
            iconOnly
            leadingIcon={Plus}
            aria-label="Add a seat"
            onClick={() => setSeats((count) => count + 1)}
          />
        </div>
      </div>
      <div className="flex items-baseline justify-between border-t border-border pt-4">
        <p className="text-body-2-regular text-muted-foreground">Total</p>
        <NumberFlow
          value={seats * price}
          format={usd}
          aria-live="polite"
          className="text-[2rem] leading-none font-semibold tracking-[-0.03em]"
        />
      </div>
      <Button
        variant="ghost"
        size="small"
        onClick={() => setSeats(Math.round(Math.random() * 400))}
      >
        Surprise me
      </Button>
    </div>
  );
}
