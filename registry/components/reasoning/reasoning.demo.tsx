"use client";

import { useState } from "react";

import { Button } from "../button/button";
import { Reasoning } from "./reasoning";

export function ReasoningDemo() {
  const [streaming, setStreaming] = useState(false);
  const [duration, setDuration] = useState(4);

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Reasoning streaming={streaming} duration={streaming ? undefined : duration}>
        <p>
          The person wants weekdays only, so weekends have to be unselectable rather than hidden.
        </p>
        <p>
          The calendar takes an isDisabled predicate. Returning true for Saturday and Sunday blocks
          them, and the keyboard skips nothing — disabled days stay focusable but cannot be picked.
        </p>
      </Reasoning>
      <Button
        size="small"
        variant="secondary"
        className="self-start"
        disabled={streaming}
        onClick={() => {
          const started = Date.now();
          setStreaming(true);
          setTimeout(() => {
            setDuration(Math.round((Date.now() - started) / 1000));
            setStreaming(false);
          }, 3200);
        }}
      >
        {streaming ? "Thinking…" : "Think again"}
      </Button>
    </div>
  );
}
