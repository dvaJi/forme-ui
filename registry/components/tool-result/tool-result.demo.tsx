"use client";

import { useEffect, useState } from "react";

import { Button } from "../button/button";
import { ToolOutput, ToolResult } from "./tool-result";

const log = [
  "$ pnpm test billing",
  "",
  " ✓ plans.test.ts (4)",
  " ✓ invoices.test.ts (6)",
  " ✓ proration.test.ts (3)",
  "",
  " Test Files  3 passed (3)",
  "      Tests  13 passed (13)",
  "   Duration  1.24s",
];

export function ToolResultDemo() {
  const [shown, setShown] = useState(1);
  const running = shown < log.length;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setShown((count) => count + 1), 350);
    return () => clearInterval(timer);
  }, [running]);

  const output = log.slice(0, shown).join("\n");

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ToolResult
        tool="bash"
        kind="terminal"
        title={running ? "Running the billing tests" : "Ran the billing tests"}
        meta={running ? undefined : "1.24s"}
        status={running ? "running" : "success"}
        copyText={output}
        onRetry={() => setShown(1)}
      >
        <ToolOutput>{output}</ToolOutput>
      </ToolResult>
      <ToolResult
        tool="fetch"
        kind="request"
        title="GET /v1/plans"
        meta="404"
        status="error"
        defaultOpen={false}
      >
        <ToolOutput language="json">{`{\n  "error": "not_found",\n  "message": "No plan called \\"team-annual\\""\n}`}</ToolOutput>
      </ToolResult>
      <Button variant="secondary" size="small" className="self-start" onClick={() => setShown(1)}>
        Run again
      </Button>
    </div>
  );
}
