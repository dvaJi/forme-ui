"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

import { ActionSwap } from "./action-swap";

const items = [
  { id: "copy", label: "Copy link", icon: <Copy />, ariaLabel: "Copy link to clipboard" },
  { id: "copied", label: "Copied", icon: <Check /> },
];

export function ActionSwapDemo() {
  const [value, setValue] = useState("copy");

  // Copied is a moment, not a state: it goes back on its own.
  useEffect(() => {
    if (value !== "copied") return;
    const timer = setTimeout(() => setValue("copy"), 1600);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <ActionSwap
      items={items}
      value={value}
      onValueChange={(next) => {
        if (next === "copied") void navigator.clipboard?.writeText(window.location.href);
        setValue(next);
      }}
    />
  );
}
