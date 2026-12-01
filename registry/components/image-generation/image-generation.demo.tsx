"use client";

import { useEffect, useState } from "react";

import { Button } from "../button/button";
import { ImageGeneration } from "./image-generation";
import type { ImageGenerationStatus } from "./image-generation";

/** A stand-in for the generated image, drawn from the chart tokens so it follows the theme. */
function Artwork() {
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="400" height="400" fill="var(--chart-6)" />
      <circle cx="290" cy="120" r="54" fill="var(--chart-3)" />
      <path d="M0 270 Q110 170 210 250 T400 220 V400 H0Z" fill="var(--chart-1)" />
      <path d="M0 320 Q140 250 260 310 T400 300 V400 H0Z" fill="var(--chart-4)" />
      <path d="M0 360 Q120 330 230 360 T400 350 V400 H0Z" fill="var(--chart-2)" />
    </svg>
  );
}

const ORDER: ImageGenerationStatus[] = ["queued", "generating", "refining", "complete"];

export function ImageGenerationDemo() {
  const [tick, setTick] = useState(0);
  const [failed, setFailed] = useState(false);

  // 0–1 queued, 2–9 generating with progress, 10–13 refining, then complete.
  const status: ImageGenerationStatus = failed
    ? "error"
    : tick < 2
      ? ORDER[0]!
      : tick < 10
        ? ORDER[1]!
        : tick < 14
          ? ORDER[2]!
          : ORDER[3]!;
  const working = status !== "complete" && status !== "error";

  useEffect(() => {
    if (!working) return;
    const timer = setInterval(() => setTick((current) => current + 1), 350);
    return () => clearInterval(timer);
  }, [working]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <ImageGeneration
        status={status}
        prompt="A quiet valley at dusk, layered hills, a low sun"
        resolution="1024 × 1024"
        progress={status === "generating" ? ((tick - 1) / 9) * 100 : undefined}
        onRetry={() => {
          setFailed(false);
          setTick(0);
        }}
      >
        <Artwork />
      </ImageGeneration>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="small"
          onClick={() => {
            setFailed(false);
            setTick(0);
          }}
        >
          Generate again
        </Button>
        <Button variant="ghost" size="small" onClick={() => setFailed(true)}>
          Fail it
        </Button>
      </div>
    </div>
  );
}
