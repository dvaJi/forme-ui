"use client";

import { useState } from "react";

import {
  ColorSelector,
  ColorSelectorItem,
  ColorSelectorLabel,
  ColorSelectorList,
} from "./color-selector";

const BRAND_COLOURS = [
  { value: "#3478f6", color: "#3478f6", label: "Blue" },
  { value: "#8b5cf6", color: "#8b5cf6", label: "Violet" },
  { value: "#ec4899", color: "#ec4899", label: "Pink" },
  { value: "#ef4444", color: "#ef4444", label: "Red" },
  { value: "#f59e0b", color: "#f59e0b", label: "Amber" },
  { value: "#10b981", color: "#10b981", label: "Emerald" },
];

export function ColorSelectorDemo() {
  const [colour, setColour] = useState("#3478f6");

  return (
    <div className="flex flex-col gap-8">
      <ColorSelector value={colour} onValueChange={setColour}>
        <ColorSelectorLabel>Accent colour</ColorSelectorLabel>
        <ColorSelectorList>
          {BRAND_COLOURS.map((preset) => (
            <ColorSelectorItem
              key={preset.value}
              value={preset.value}
              color={preset.color}
              label={preset.label}
            />
          ))}
        </ColorSelectorList>
      </ColorSelector>

      <p className="text-caption-1-regular text-muted-foreground">
        Selected: <span className="font-mono text-foreground">{colour}</span>
      </p>

      <ColorSelector defaultValue="#10b981" name="surface">
        <ColorSelectorLabel>Surface tint</ColorSelectorLabel>
        <ColorSelectorList>
          {BRAND_COLOURS.slice(0, 4).map((preset) => (
            <ColorSelectorItem
              key={preset.value}
              value={preset.value}
              color={preset.color}
              label={preset.label}
            />
          ))}
          <ColorSelectorItem value="muted" color="var(--muted)" label="Neutral" disabled />
        </ColorSelectorList>
      </ColorSelector>
    </div>
  );
}
