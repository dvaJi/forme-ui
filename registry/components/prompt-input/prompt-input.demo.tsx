"use client";

import { useState } from "react";

import { PromptInput } from "./prompt-input";

const chips = ["Web search", "Deep research"];

export function PromptInputDemo() {
  const [streaming, setStreaming] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [on, setOn] = useState<string[]>(["Web search"]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <PromptInput
        streaming={streaming}
        onStop={() => setStreaming(false)}
        onSubmit={({ text, files }) => {
          setSent(
            files.length ? `${text} (+${files.length} file${files.length > 1 ? "s" : ""})` : text,
          );
          setStreaming(true);
          setTimeout(() => setStreaming(false), 2400);
        }}
        toolbar={chips.map((chip) => {
          const pressed = on.includes(chip);
          return (
            <button
              key={chip}
              type="button"
              aria-pressed={pressed}
              onClick={() =>
                setOn((current) =>
                  pressed ? current.filter((entry) => entry !== chip) : [...current, chip],
                )
              }
              className={`h-7 cursor-pointer rounded-full border px-2.5 text-caption-1-medium ${
                pressed
                  ? "border-transparent bg-ghost text-ghost-foreground"
                  : "border-control-border text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {chip}
            </button>
          );
        })}
      />
      <p aria-live="polite" className="px-2 text-caption-1-regular text-muted-foreground">
        {sent
          ? streaming
            ? `Answering “${sent}”… press the square to stop.`
            : `Sent “${sent}”.`
          : "Enter to send, Shift+Enter for a new line. Paste an image to attach it."}
      </p>
    </div>
  );
}
