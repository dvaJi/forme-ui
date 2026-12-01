"use client";

import { useState } from "react";

import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
} from "./combobox";

const ALL = [
  { value: "eur", label: "Euro", group: "Europe" },
  { value: "gbp", label: "Pound sterling", group: "Europe" },
  { value: "chf", label: "Swiss franc", group: "Europe" },
  { value: "usd", label: "US dollar", group: "Americas" },
  { value: "cad", label: "Canadian dollar", group: "Americas" },
  { value: "brl", label: "Brazilian real", group: "Americas" },
  { value: "jpy", label: "Japanese yen", group: "Asia" },
  { value: "inr", label: "Indian rupee", group: "Asia" },
] as const;

type Currency = (typeof ALL)[number];

const GROUPS = [...new Set(ALL.map((entry) => entry.group))].map((group) => ({
  value: group,
  items: ALL.filter((entry) => entry.group === group),
}));

export function ComboboxDemo() {
  const [currency, setCurrency] = useState<Currency | null>(null);

  return (
    <div className="flex max-w-sm flex-col gap-8">
      <div className="grid gap-1.5">
        <label htmlFor="currency" className="text-body-medium">
          Billing currency
        </label>
        <Combobox
          items={GROUPS}
          value={currency}
          onValueChange={(next) => setCurrency(next)}
          // Base UI compares option values by reference, so the label is what a
          // screen reader hears and what the field echoes back once chosen.
          itemToStringLabel={(item: Currency) => item.label}
          itemToStringValue={(item: Currency) => item.value}
        >
          <ComboboxInputGroup>
            <ComboboxInput id="currency" placeholder="Search currencies…" />
            <ComboboxTrigger aria-label="Show currencies" />
          </ComboboxInputGroup>

          <ComboboxContent>
            <ComboboxEmpty>No currency matches that.</ComboboxEmpty>
            <ComboboxList>
              {(group: (typeof GROUPS)[number], index: number) => (
                <ComboboxGroup key={group.value} items={group.items}>
                  {index > 0 ? <ComboboxSeparator /> : null}
                  <ComboboxLabel>{group.value}</ComboboxLabel>
                  <ComboboxCollection>
                    {(item: Currency) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxCollection>
                </ComboboxGroup>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <p className="text-caption-1-regular text-muted-foreground">
          {currency ? `Invoices are issued in ${currency.label}.` : "Type to filter the list."}
        </p>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="free" className="text-body-medium">
          Any currency
        </label>
        <Combobox items={ALL} itemToStringLabel={(item: Currency) => item.label}>
          <ComboboxInputGroup>
            <ComboboxInput id="free" placeholder="Search currencies…" />
            <ComboboxTrigger aria-label="Show currencies" />
          </ComboboxInputGroup>

          <ComboboxContent>
            <ComboboxEmpty>No currency matches that.</ComboboxEmpty>
            <ComboboxList>
              {(item: Currency) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    </div>
  );
}
