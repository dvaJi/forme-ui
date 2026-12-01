"use client";

import { Archive, Trash2 } from "lucide-react";
import { useState } from "react";

import { ConfirmButton } from "./confirm-button";

export function ConfirmButtonDemo() {
  const [log, setLog] = useState("Nothing deleted yet.");

  return (
    <div className="flex flex-col items-start gap-4">
      <ConfirmButton
        icon={<Trash2 aria-hidden />}
        question="Delete forme-web?"
        onConfirm={() =>
          new Promise<void>((resolve) =>
            setTimeout(() => {
              setLog("forme-web was deleted.");
              resolve();
            }, 900),
          )
        }
      >
        Delete project
      </ConfirmButton>
      <ConfirmButton
        icon={<Archive aria-hidden />}
        question="Archive 12 issues?"
        confirmLabel="Archive"
        onConfirm={() => setLog("12 issues archived.")}
      >
        Archive closed
      </ConfirmButton>
      <p aria-live="polite" className="text-caption-1-regular text-muted-foreground">
        {log}
      </p>
    </div>
  );
}
