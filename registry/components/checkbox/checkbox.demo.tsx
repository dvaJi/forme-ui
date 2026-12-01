"use client";

import { useState } from "react";

import { Checkbox } from "./checkbox";

const ROWS = ["main", "release/2.4", "feature/cache", "fix/typo"];

/** A controlled box with nowhere to go; the display-only rows use it. */
const noop = () => {};

export function CheckboxDemo() {
  const [terms, setTerms] = useState(true);
  const [updates, setUpdates] = useState(false);
  const [picked, setPicked] = useState<string[]>(["main"]);
  const [comments, setComments] = useState(true);
  const [mentions, setMentions] = useState(true);
  const [digest, setDigest] = useState(false);

  const all = picked.length === ROWS.length;
  const some = picked.length > 0 && !all;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex max-w-64 flex-col gap-3">
        <Checkbox checked={terms} onCheckedChange={setTerms} label="Accept terms and conditions" />
        <Checkbox checked={updates} onCheckedChange={setUpdates} label="Email me product updates" />
        <Checkbox checked indeterminate onCheckedChange={noop} label="Select all (partial)" />
        <Checkbox checked disabled onCheckedChange={noop} label="Disabled" />
      </div>

      <div className="flex w-full max-w-64 flex-col gap-3">
        <Checkbox
          checked={comments}
          onCheckedChange={setComments}
          label="Comments"
          description="Replies on threads you started."
        />
        <Checkbox
          checked={mentions}
          onCheckedChange={setMentions}
          label="Mentions"
          description="Whenever someone tags you by name."
        />
        <Checkbox
          checked={digest}
          onCheckedChange={setDigest}
          label="Weekly digest"
          description="A summary of activity every Monday."
        />
        <Checkbox
          checked={false}
          disabled
          onCheckedChange={noop}
          label="SMS alerts"
          description="Add a phone number to enable."
        />
      </div>

      <div className="flex flex-col gap-3">
        <Checkbox label="Delete every branch except main" destructive />
        <Checkbox label="I understand this cannot be undone" destructive />
      </div>

      {/* The case indeterminate exists for: a parent that owns a list. */}
      <fieldset className="grid max-w-sm gap-2.5 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 text-caption-1-medium text-muted-foreground">
          Branches to keep
        </legend>
        <Checkbox
          label="All branches"
          checked={all}
          indeterminate={some}
          onCheckedChange={(checked) => setPicked(checked ? [...ROWS] : [])}
        />
        <div className="ms-6 grid gap-2.5">
          {ROWS.map((branch) => (
            <Checkbox
              key={branch}
              label={branch}
              checked={picked.includes(branch)}
              onCheckedChange={(checked) =>
                setPicked((current) =>
                  checked ? [...current, branch] : current.filter((entry) => entry !== branch),
                )
              }
            />
          ))}
        </div>
      </fieldset>
    </div>
  );
}
