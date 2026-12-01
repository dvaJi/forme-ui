"use client";

import { MessagesSquare, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { AgentComposer } from "./agent-composer";

export function AgentComposerDemo() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(0);

  // A stand-in for a reply: it finishes on its own after a few seconds.
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setBusy(false), 4000);
    return () => clearTimeout(timer);
  }, [busy]);

  return (
    <div className="w-full max-w-xl">
      <AgentComposer
        busy={busy}
        onSubmit={() => {
          setSent((count) => count + 2);
          setBusy(true);
        }}
        onStop={() => setBusy(false)}
        controls={
          <span className="hidden items-center gap-1 px-2 text-body-2-medium text-muted-foreground sm:flex">
            <Sparkles aria-hidden className="size-3.5" />
            Forge 1
          </span>
        }
        status={
          <>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-1.5 rounded-full bg-success" />
              Connected
            </span>
            <span className="flex items-center gap-1.5 tnum">
              <MessagesSquare aria-hidden />
              {sent === 0 ? "New chat" : `${sent} messages`}
            </span>
          </>
        }
      />
    </div>
  );
}
