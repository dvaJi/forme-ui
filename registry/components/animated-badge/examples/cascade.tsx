"use client";

import { useState } from "react";

import { Button } from "../../button/button";
import { AnimatedBadge } from "../animated-badge";
import type { AnimatedBadgeStatus } from "../animated-badge";

const checks: { status: AnimatedBadgeStatus; label: string }[] = [
  { status: "warning", label: "2 checks pending" },
  { status: "destructive", label: "1 check failed" },
  { status: "success", label: "All checks passed" },
];

export function CascadeExample() {
  const [index, setIndex] = useState(0);
  const check = checks[index] ?? checks[0];
  if (!check) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <AnimatedBadge status={check.status} size="sm" animation="cascade">
        {check.label}
      </AnimatedBadge>
      <Button
        size="small"
        variant="secondary"
        onClick={() => setIndex((value) => (value + 1) % checks.length)}
      >
        Next result
      </Button>
    </div>
  );
}
