"use client";

import { useState } from "react";

import { MicSelector } from "./mic-selector";

export function MicSelectorDemo() {
  const [deviceId, setDeviceId] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <MicSelector value={deviceId} onValueChange={setDeviceId} />
      <p className="text-caption-1-medium text-muted-foreground">
        {deviceId ? (
          <>
            Recording from <code className="tnum">{deviceId.slice(0, 12)}…</code>
          </>
        ) : (
          "Pick a device and its id goes into getUserMedia."
        )}
      </p>
    </div>
  );
}
