"use client";

import { useState } from "react";

import { Switch } from "./switch";

export function SwitchDemo() {
  const [on, setOn] = useState(true);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <Switch checked={on} onCheckedChange={setOn} label="Enable notifications" />
        <Switch checked={false} onCheckedChange={() => {}} label="Off" />
        <Switch checked disabled onCheckedChange={() => {}} label="Disabled" />
      </div>

      <div className="flex flex-col gap-3">
        <Switch label="Email me about releases" defaultChecked />
        <Switch label="Weekly digest" />
        <Switch label="Disabled, unchecked" disabled />
      </div>

      <div className="flex flex-col gap-3">
        <Switch aria-label="Compact, no visible label" defaultChecked />
        <div className="max-w-64 rounded-xl border border-border bg-card p-4">
          <Switch
            label="Send me a summary of everything that happened in the workspace this week"
            defaultChecked
          />
        </div>
      </div>
    </div>
  );
}
