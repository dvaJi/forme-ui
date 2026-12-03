"use client";

import { useEffect, useState } from "react";

import { Button } from "../button/button";
import { AnimatedBadge } from "./animated-badge";
import type { AnimatedBadgeStatus } from "./animated-badge";

const steps: { status: AnimatedBadgeStatus; label: string; hold: number }[] = [
  { status: "neutral", label: "Queued", hold: 900 },
  { status: "loading", label: "Building", hold: 1800 },
  { status: "info", label: "Deploying to edge", hold: 1400 },
  { status: "success", label: "Live", hold: 0 },
];

export function AnimatedBadgeDemo() {
  // -1 is the resting badge before the first deploy.
  const [step, setStep] = useState(-1);
  const current = steps[step];
  const running = step >= 0 && step < steps.length - 1;

  useEffect(() => {
    if (!running || !current) return;
    const timer = setTimeout(() => setStep((value) => value + 1), current.hold);
    return () => clearTimeout(timer);
  }, [running, current]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <AnimatedBadge status={current?.status ?? "neutral"} role="status">
        {current?.label ?? "Not deployed"}
      </AnimatedBadge>
      <Button size="small" variant="secondary" disabled={running} onClick={() => setStep(0)}>
        {step === steps.length - 1 ? "Deploy again" : "Deploy"}
      </Button>
    </div>
  );
}
