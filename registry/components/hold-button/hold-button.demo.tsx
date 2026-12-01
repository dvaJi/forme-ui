"use client";

import { Check, KeyRound, PhoneOff } from "lucide-react";
import { useState } from "react";

import { HoldButton } from "./hold-button";

export function HoldButtonDemo() {
  const [log, setLog] = useState("Press and hold a button.");

  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap gap-3">
        <HoldButton
          onConfirm={() => setLog("API key revoked.")}
          doneLabel={
            <>
              <Check aria-hidden /> Revoked
            </>
          }
        >
          <KeyRound aria-hidden /> Hold to revoke key
        </HoldButton>
        <HoldButton
          variant="primary"
          duration={900}
          onConfirm={() => setLog("Call ended for everyone.")}
          doneLabel={
            <>
              <Check aria-hidden /> Ended
            </>
          }
        >
          <PhoneOff aria-hidden /> End for all
        </HoldButton>
      </div>
      <p aria-live="polite" className="text-caption-1-regular text-muted-foreground">
        {log}
      </p>
    </div>
  );
}
