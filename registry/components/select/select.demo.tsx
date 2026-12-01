"use client";

import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectField,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./select";

const PLANS = [
  { value: "monthly", label: "Pay monthly — $14" },
  { value: "yearly", label: "Pay yearly — $129" },
  { value: "lifetime", label: "Pay once — $199" },
];

const REGIONS = [
  { value: "eu", label: "Frankfurt" },
  { value: "uk", label: "London" },
  { value: "us-east", label: "Virginia" },
  { value: "us-west", label: "Oregon" },
];

export function SelectDemo() {
  const [plan, setPlan] = useState("yearly");

  return (
    <div className="flex w-full max-w-xs flex-col gap-6">
      {/* `items` is what the trigger reads to roll the label in the list's
          direction: picking something lower rises from below. The field carries
          the label and the help text, so the control sits in a form like any
          input does. */}
      <SelectField label="Billing plan" description="Change at any time.">
        <Select items={PLANS} value={plan} onValueChange={(next) => setPlan(String(next))}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PLANS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SelectField>

      <SelectField label="Region">
        <Select items={REGIONS} defaultValue="eu">
          <SelectTrigger>
            <SelectValue placeholder="Choose a region" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Europe</SelectLabel>
              <SelectItem value="eu">Frankfurt</SelectItem>
              <SelectItem value="uk">London</SelectItem>
            </SelectGroup>
            <SelectGroup>
              <SelectLabel>Americas</SelectLabel>
              <SelectItem value="us-east">Virginia</SelectItem>
              <SelectItem value="us-west">Oregon</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </SelectField>

      {/* A toolbar control: no room for a label, so the trigger names itself. */}
      <Select disabled items={REGIONS} defaultValue="eu">
        <SelectTrigger aria-label="Region, disabled">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="eu">Frankfurt</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
