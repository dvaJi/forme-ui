"use client";

import { useEffect, useState } from "react";

import { Button } from "../button/button";
import { ToolApproval } from "./tool-approval";
import type { ToolApprovalStatus } from "./tool-approval";

export function ToolApprovalDemo() {
  const [status, setStatus] = useState<ToolApprovalStatus>("pending");

  // Once allowed, the call runs for a moment and finishes.
  useEffect(() => {
    if (status !== "approved") return;
    const run = setTimeout(() => setStatus("running"), 500);
    return () => clearTimeout(run);
  }, [status]);
  useEffect(() => {
    if (status !== "running") return;
    const finish = setTimeout(() => setStatus("complete"), 1600);
    return () => clearTimeout(finish);
  }, [status]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ToolApproval
        tool="delete_branch"
        title="Delete the branch fix/proration?"
        description="It was merged into main two days ago. Nothing on it is unmerged."
        parameters={[
          { label: "repository", value: "acme/billing" },
          { label: "branch", value: "fix/proration" },
          { label: "force", value: "false" },
        ]}
        status={status}
        onApprove={() => setStatus("approved")}
        onAlwaysAllow={() => setStatus("approved")}
        onDeny={() => setStatus("denied")}
      />
      <Button
        variant="secondary"
        size="small"
        className="self-start"
        onClick={() => setStatus("pending")}
      >
        Ask again
      </Button>
    </div>
  );
}
