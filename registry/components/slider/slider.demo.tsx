"use client";

import { Volume1, Volume2, VolumeX } from "lucide-react";
import { useState } from "react";

import { Button } from "../button/button";
import { NumberFlow } from "../number-flow/number-flow";
import { Slider } from "./slider";

const MONEY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const percent = (value: number) => `${value}%`;

/** What each shortlisted studio actually quoted. A range over these is honest. */
const QUOTES = [
  1400, 1850, 2200, 2400, 2650, 2900, 3100, 3300, 3450, 3700, 3900, 4200, 4400, 4600, 4750, 5100,
  5400, 5600, 5900, 6300, 6500, 6800, 7200, 7400, 7900, 8300, 8600, 9100, 9400, 9800, 10500, 11800,
];

export function SliderDemo() {
  // Each example owns its state, so dragging one slider re-renders only that one.
  return (
    <div className="flex w-full max-w-md flex-col gap-10">
      <BudgetExample />
      <VolumeExample />
      <FrameRateExample />
      <DeployWindowExample />
    </div>
  );
}

function BudgetExample() {
  const [budget, setBudget] = useState<[number, number]>([2000, 8000]);

  // The count moves with the range, which is the point of a slider over two
  // number fields: the answer is in the same glance as the question.
  const matches = QUOTES.filter((quote) => quote >= budget[0] && quote <= budget[1]).length;

  return (
    <section className="grid gap-3">
      <Slider
        label="Budget"
        value={budget}
        onValueChange={(next) => setBudget(next as [number, number])}
        min={0}
        max={12000}
        step={100}
        minStepsBetweenValues={5}
        thumbLabels={["Minimum budget", "Maximum budget"]}
        formatValue={(value) => MONEY.format(value)}
      />
      <p className="flex items-baseline gap-1 text-caption-1-regular text-muted-foreground">
        <NumberFlow value={matches} className="text-body-2-medium text-foreground" duration={240} />
        of {QUOTES.length} shortlisted studios quote in this range
      </p>
    </section>
  );
}

function VolumeExample() {
  const [volume, setVolume] = useState(60);
  const [lastVolume, setLastVolume] = useState(60);
  const muted = volume === 0;
  const VolumeIcon = muted ? VolumeX : volume < 50 ? Volume1 : Volume2;

  // Each label is a preset: pressing 50% moves the thumb there, and the one the
  // slider is sitting on is marked as pressed. The icon swaps on mute.
  return (
    <section className="grid gap-3">
      <Slider
        label="Volume"
        value={volume}
        onValueChange={(next) => setVolume(next as number)}
        max={100}
        step={5}
        formatValue={percent}
        marks={[
          { value: 0, label: "0%" },
          { value: 25, label: "25%" },
          { value: 50, label: "50%" },
          { value: 75, label: "75%" },
          { value: 100, label: "100%" },
        ]}
        start={
          <Button
            variant="ghost"
            iconOnly
            aria-label={muted ? "Unmute" : "Mute"}
            aria-pressed={muted}
            onClick={() => {
              if (muted) {
                setVolume(lastVolume || 50);
              } else {
                setLastVolume(volume);
                setVolume(0);
              }
            }}
            leadingIcon={VolumeIcon}
          />
        }
      />
      <p className="text-caption-1-regular text-muted-foreground">
        Press a label to jump to it. The readout rolls one digit at a time.
      </p>
    </section>
  );
}

function FrameRateExample() {
  return (
    <section className="grid gap-3">
      <Slider
        label="Frame rate"
        defaultValue={30}
        max={60}
        step={1}
        marks={[0, 15, 30, 45, 60]}
        formatValue={(value) => `${value} fps`}
      />
      <p className="text-caption-1-regular text-muted-foreground">
        A bare number draws a tick and leaves the scale unlabelled; every tick pales once the fill
        passes it.
      </p>
    </section>
  );
}

function DeployWindowExample() {
  return (
    <section className="grid gap-3">
      <Slider
        label="Deploy window"
        defaultValue={[9, 17]}
        max={24}
        step={1}
        formatValue={(value) => `${String(value).padStart(2, "0")}:00`}
        disabled
      />
      <p className="text-caption-1-regular text-muted-foreground">
        Locked while a release is in progress.
      </p>
    </section>
  );
}
