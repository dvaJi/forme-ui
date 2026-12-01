"use client";

import { useState } from "react";

import { Button } from "../button/button";
import { TextReveal } from "./text-reveal";
import type { TextRevealVariant } from "./text-reveal";

const variants: TextRevealVariant[] = ["blur", "rise", "fade"];

export function TextRevealDemo() {
  const [variant, setVariant] = useState<TextRevealVariant>("blur");
  const [run, setRun] = useState(0);

  return (
    <div className="flex flex-col gap-6">
      <TextReveal
        key={`${variant}-${run}`}
        as="h3"
        variant={variant}
        className="max-w-lg text-[2rem] leading-[1.1] font-medium tracking-[-0.03em]"
      >
        The parts you rebuild on every project, finished once.
      </TextReveal>
      <div className="flex flex-wrap gap-2">
        {variants.map((entry) => (
          <Button
            key={entry}
            size="small"
            variant={entry === variant ? "ghost" : "secondary"}
            aria-pressed={entry === variant}
            onClick={() => {
              setVariant(entry);
              setRun((count) => count + 1);
            }}
            className="capitalize"
          >
            {entry}
          </Button>
        ))}
      </div>
    </div>
  );
}
