"use client";

import { useEffect, useState } from "react";

import { Button } from "../../components/button/button";
import { ChatMessage } from "../../components/chat-message/chat-message";
import { AgentThinking } from "./agent-thinking";

const script = [
  { activity: "Thinking", ms: 1400 },
  { activity: "Searching the docs for “proration”", ms: 1800 },
  { activity: "Reading billing/plans.ts", ms: 1500 },
  { activity: "Reading billing/invoices.ts", ms: 1300 },
  { activity: "Drafting the change", ms: 2000 },
];

/** A stand-in for an agent's status stream. Yours would arrive over SSE or a socket. */
export function AgentThinkingDemo() {
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const [stopped, setStopped] = useState(false);
  const done = stopped || step >= script.length;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setStep((current) => current + 1), script[step]!.ms);
    return () => clearTimeout(timer);
  }, [step, done]);

  function restart() {
    setStep(0);
    setStopped(false);
    setRun((current) => current + 1);
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
      <ChatMessage from="user">Can we prorate plan upgrades mid-cycle?</ChatMessage>
      <AgentThinking
        key={run}
        activity={script[Math.min(step, script.length - 1)]!.activity}
        done={done}
        onStop={() => setStopped(true)}
      />
      {done ? (
        <ChatMessage from="assistant" className="animate-enter">
          {stopped
            ? "Stopped. Ask again whenever you are ready."
            : "Yes. Upgrades already compute the remaining days in plans.ts; invoices.ts only needs to bill the difference instead of the full price. I have drafted that change."}
        </ChatMessage>
      ) : null}
      <Button variant="secondary" size="small" className="self-start" onClick={restart}>
        Run again
      </Button>
    </div>
  );
}
