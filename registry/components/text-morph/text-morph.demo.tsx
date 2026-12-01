"use client";

import { useEffect, useState } from "react";

import { Button } from "../button/button";
import { TextMorph } from "./text-morph";

type Stage = "idle" | "working" | "done";

const publishLabel = { idle: "Publish", working: "Publishing", done: "Published" } as const;

export function TextMorphDemo() {
  const [stage, setStage] = useState<Stage>("idle");
  const [following, setFollowing] = useState(false);

  // A stand-in for the request: working for a moment, then done, then ready
  // to go again so the demo can be replayed.
  useEffect(() => {
    if (stage === "idle") return;
    const next = window.setTimeout(
      () => setStage(stage === "working" ? "done" : "idle"),
      stage === "working" ? 1400 : 2000,
    );
    return () => window.clearTimeout(next);
  }, [stage]);

  return (
    <div className="flex flex-col items-start gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          aria-busy={stage === "working" || undefined}
          onClick={() => stage === "idle" && setStage("working")}
        >
          <TextMorph>{publishLabel[stage]}</TextMorph>
        </Button>
        <Button
          variant="secondary"
          aria-pressed={following}
          onClick={() => setFollowing((value) => !value)}
        >
          <TextMorph>{following ? "Following" : "Follow"}</TextMorph>
        </Button>
      </div>

      <p className="text-body-regular text-muted-foreground">
        Status:{" "}
        <TextMorph aria-live="polite" className="text-foreground">
          {stage === "idle" ? "Draft" : stage === "working" ? "Uploading" : "Live"}
        </TextMorph>
      </p>
    </div>
  );
}
