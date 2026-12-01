"use client";

import { FileText, Globe, Search, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "../../components/button/button";
import { AgentLog, AgentLogItem, AgentLogWorking } from "./agent-log";

const results = [
  "stripe.com/docs/billing/subscriptions/prorations",
  "paddle.com/help/manage/proration",
  "Proration: charge the difference, not the plan",
];

/** Each tick is one event from the agent. Yours would come from a stream. */
const EVENTS = 9;

export function AgentLogDemo() {
  const [run, setRun] = useState(0);
  const [tick, setTick] = useState(0);
  const finished = tick >= EVENTS;

  useEffect(() => {
    if (finished) return;
    const timer = setTimeout(() => setTick((current) => current + 1), tick === 0 ? 400 : 900);
    return () => clearTimeout(timer);
  }, [tick, finished]);

  const reading = tick >= 5;
  return (
    <div key={run} className="flex w-full max-w-md flex-col gap-4">
      <div className="rounded-xl border border-border bg-card lit edge p-4">
        <AgentLog label="Research">
          {tick >= 1 ? (
            <AgentLogItem
              icon={<Search />}
              title="Searched the web for proration"
              status={tick < 4 ? "running" : "done"}
              meta={tick >= 4 ? "3 results" : undefined}
            >
              {tick >= 2 ? (
                <AgentLog>
                  {results.slice(0, Math.min(3, tick - 1)).map((result) => (
                    <AgentLogItem key={result} icon={<Globe />} title={result} />
                  ))}
                </AgentLog>
              ) : null}
            </AgentLogItem>
          ) : null}
          {reading ? (
            <AgentLogItem
              icon={<FileText />}
              title="Read billing/plans.ts"
              detail="Upgrades already compute the remaining days"
              meta="0.8s"
            />
          ) : null}
          {tick >= 6 ? (
            <AgentLogItem
              icon={<TriangleAlert />}
              title="Could not open billing/legacy.ts"
              detail="The file was moved in #482"
              status="error"
            />
          ) : null}
          {tick >= 7 ? (
            <AgentLogItem
              icon={<FileText />}
              title="Reading billing/invoices.ts"
              status={tick < 8 ? "running" : "done"}
              meta={tick >= 8 ? "1.1s" : undefined}
            />
          ) : null}
        </AgentLog>
        {finished ? null : <AgentLogWorking>{tick < 4 ? "Searching" : "Working"}</AgentLogWorking>}
      </div>
      <Button
        variant="secondary"
        size="small"
        className="self-start"
        onClick={() => {
          setTick(0);
          setRun((current) => current + 1);
        }}
      >
        Run again
      </Button>
    </div>
  );
}
