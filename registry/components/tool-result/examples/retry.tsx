"use client";

import { useEffect, useState } from "react";

import { ToolOutput, ToolResult } from "../tool-result";
import type { ToolResultStatus } from "../tool-result";

export function RetryExample() {
  const [attempt, setAttempt] = useState(1);
  const [status, setStatus] = useState<ToolResultStatus>("running");

  // The first call times out; "Run again" makes a second one that succeeds.
  useEffect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => setStatus(attempt === 1 ? "error" : "success"), 1400);
    return () => clearTimeout(timer);
  }, [status, attempt]);

  return (
    <ToolResult
      kind="request"
      tool="fetch"
      title="GET /v1/customers?plan=business"
      status={status}
      meta={
        status === "error" ? "504 · 30.0s" : status === "success" ? "200 OK · 412ms" : undefined
      }
      defaultOpen
      onRetry={() => {
        setAttempt((count) => count + 1);
        setStatus("running");
      }}
      className="w-full max-w-xl"
    >
      {status === "error" ? (
        <ToolOutput language="json">{`{\n  "error": "upstream_timeout",\n  "message": "The billing service did not answer within 30s."\n}`}</ToolOutput>
      ) : status === "success" ? (
        <ToolOutput language="json">{`{\n  "data": [\n    { "id": "cus_8f2k", "name": "Northwind", "seats": 48 },\n    { "id": "cus_1a9x", "name": "Globex", "seats": 120 }\n  ],\n  "has_more": false\n}`}</ToolOutput>
      ) : null}
    </ToolResult>
  );
}
