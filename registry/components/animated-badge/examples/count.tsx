"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "../../button/button";
import { AnimatedBadge } from "../animated-badge";

export function CountExample() {
  const [count, setCount] = useState(3);

  return (
    <div className="flex items-center gap-3">
      <Button
        size="small"
        variant="ghost"
        iconOnly
        leadingIcon={Minus}
        aria-label="One fewer"
        disabled={count === 0}
        onClick={() => setCount((value) => value - 1)}
      />
      <AnimatedBadge status={count === 0 ? "neutral" : "info"} showIcon={false}>
        {count === 0 ? "All read" : `${count} unread`}
      </AnimatedBadge>
      <Button
        size="small"
        variant="ghost"
        iconOnly
        leadingIcon={Plus}
        aria-label="One more"
        onClick={() => setCount((value) => value + 1)}
      />
    </div>
  );
}
