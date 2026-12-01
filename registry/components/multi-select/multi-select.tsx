"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronDown, X } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";

import { cn } from "../../lib/cn";

export interface MultiSelectOption {
  value: string;
  label: string;
  /** Options sharing a group are listed together under its name, in first-seen order. */
  group?: string;
  disabled?: boolean;
}

export interface MultiSelectProps {
  /** Visible label. */
  label: string;
  options: readonly MultiSelectOption[];
  /** Selected values, in the order they were chosen. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  /** Help text under the field. Replaced by `error` when there is one. */
  description?: string;
  error?: string;
  /** The most that can be chosen. The rest of the list waits until one is removed. */
  max?: number;
  /** Shown when the search matches nothing. */
  emptyMessage?: string;
  /** Submits each selected value under this name in a plain form. */
  name?: string;
  disabled?: boolean;
  className?: string;
}

interface Group {
  value: string;
  items: MultiSelectOption[];
}

/**
 * Choose several things from a long list: a field of removable chips you can
 * type into to filter, over a list where each option toggles.
 *
 * Built on Base UI's Combobox, which carries the parts that are easy to get
 * wrong — the combobox and listbox roles, the active option announced as you
 * arrow through, the popup positioned and kept on screen, focus that never
 * leaves the field. On top of it:
 * - Chips keep the order things were chosen in, not the order of the list.
 * - Backspace in an empty search removes the last chip; the arrow keys walk
 *   into the chips, and Delete removes the focused one.
 * - Choosing keeps the list open and clears the search, so the next pick is
 *   one keystroke away.
 * - With `max`, a counter shows how many are left and unchosen options wait,
 *   disabled, until there is room.
 */
export function MultiSelect({
  label,
  options,
  value: controlled,
  defaultValue = [],
  onValueChange,
  placeholder = "Search…",
  description,
  error,
  max,
  emptyMessage = "No matches",
  name,
  disabled,
  className,
}: MultiSelectProps) {
  const id = useId();
  const field = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const values = controlled ?? uncontrolled;

  const byValue = useMemo(
    () => new Map(options.map((option) => [option.value, option])),
    [options],
  );
  // Base UI compares options by reference, so the selection is mapped back onto
  // the very objects in `options`.
  const selected = values.flatMap((value) => byValue.get(value) ?? []);
  const full = max !== undefined && selected.length >= max;

  const groups = useMemo(() => {
    if (!options.some((option) => option.group)) return null;
    const found = new Map<string, Group>();
    for (const option of options) {
      const key = option.group ?? "Other";
      const group = found.get(key) ?? { value: key, items: [] };
      group.items.push(option);
      found.set(key, group);
    }
    return [...found.values()];
  }, [options]);

  function change(next: MultiSelectOption[]) {
    const nextValues = next.map((option) => option.value);
    if (controlled === undefined) setUncontrolled(nextValues);
    onValueChange?.(nextValues);
  }

  const message = error ?? description;
  const messageId = message ? `${id}-message` : undefined;

  function renderOption(option: MultiSelectOption) {
    const chosen = values.includes(option.value);
    return (
      <Combobox.Item
        key={option.value}
        value={option}
        disabled={option.disabled || (full && !chosen)}
        className={cn(
          "flex cursor-default select-none items-center gap-2.5 rounded-md px-2 py-1.5 text-body-2-regular text-foreground outline-none",
          "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
          "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        )}
      >
        {/* A box rather than a bare check, so an unchosen option still says it can be ticked. */}
        <span
          aria-hidden
          className={cn(
            "grid size-4 shrink-0 place-items-center rounded-sm border border-control-border",
            chosen && "border-transparent bg-button-primary text-primary-foreground",
          )}
        >
          <Combobox.ItemIndicator>
            <Check className="size-3" strokeWidth={3} />
          </Combobox.ItemIndicator>
        </span>
        <span className="min-w-0 flex-1 truncate">{option.label}</span>
      </Combobox.Item>
    );
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={`${id}-input`} className="text-body-medium text-foreground">
          {label}
        </label>
        {max !== undefined ? (
          <span className="text-caption-1-regular text-muted-foreground tnum">
            {selected.length} of {max}
          </span>
        ) : null}
      </div>

      <Combobox.Root
        multiple
        items={groups ?? options}
        value={selected}
        onValueChange={change}
        name={name}
        disabled={disabled}
        // Base UI closes the list after a filtered pick; keeping it open means the
        // next pick is one more search away. The search itself still clears.
        onOpenChange={(open, details) => {
          if (!open && details.reason === "item-press") details.cancel();
        }}
      >
        <Combobox.Chips
          ref={field}
          // The whole frame is the field: a click on its padding focuses the search.
          onMouseDown={(event) => {
            if (event.target !== event.currentTarget) return;
            event.preventDefault();
            input.current?.focus();
          }}
          className={cn(
            "flex min-h-9 w-full cursor-text flex-wrap items-center gap-1 rounded-md border border-control-border bg-card well py-1 ps-1.5 pe-1",
            "hover:border-control-border-hover focus-within:border-ring",
            error && "border-destructive focus-within:border-destructive",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          {selected.map((option) => (
            <Combobox.Chip
              key={option.value}
              aria-label={option.label}
              className="flex h-6 min-w-0 animate-[enter-in_var(--duration-fast)_var(--ease-entrance)_both] items-center gap-0.5 rounded-sm border border-border bg-muted ps-2 pe-0.5 text-caption-1-medium text-foreground outline-none focus:border-transparent focus:bg-brand-subtle focus:text-brand-strong"
            >
              <span className="truncate">{option.label}</span>
              <Combobox.ChipRemove
                aria-label={`Remove ${option.label}`}
                className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-xs text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X aria-hidden className="size-3" />
              </Combobox.ChipRemove>
            </Combobox.Chip>
          ))}
          <Combobox.Input
            ref={input}
            id={`${id}-input`}
            placeholder={selected.length ? undefined : placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={messageId}
            className="h-7 min-w-16 flex-1 bg-transparent px-1 text-body-regular text-foreground outline-none placeholder:text-text-disabled"
          />
          <div className="flex shrink-0 items-center self-start">
            {selected.length ? (
              <Combobox.Clear
                aria-label="Clear all"
                className="grid size-7 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X aria-hidden className="size-3.5" />
              </Combobox.Clear>
            ) : null}
            <Combobox.Trigger
              aria-label="Show options"
              className="group grid size-7 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <ChevronDown
                aria-hidden
                className="size-4 transition-transform duration-fast ease-standard group-data-[popup-open]:rotate-180"
              />
            </Combobox.Trigger>
          </div>
        </Combobox.Chips>

        <Combobox.Portal>
          <Combobox.Positioner anchor={field} sideOffset={6} align="start" className="z-50">
            <Combobox.Popup
              className={cn(
                "w-(--anchor-width) max-h-[min(var(--available-height),20rem)] overflow-y-auto rounded-xl floating p-1.5 text-popover-foreground",
                "origin-(--transform-origin) transition-[opacity,scale,filter] duration-fast ease-entrance data-[ending-style]:ease-exit data-[ending-style]:scale-96 data-[ending-style]:opacity-0 data-[ending-style]:blur-[3px] data-[starting-style]:scale-96 data-[starting-style]:opacity-0 data-[starting-style]:blur-[3px]",
              )}
            >
              <Combobox.Empty className="px-2 py-6 text-center text-body-2-regular text-muted-foreground empty:hidden">
                {emptyMessage}
              </Combobox.Empty>
              <Combobox.List>
                {groups
                  ? (group: Group) => (
                      <Combobox.Group key={group.value} items={group.items}>
                        <Combobox.GroupLabel className="px-2 pt-2 pb-1 text-caption-2-semibold uppercase tracking-[0.1em] text-muted-foreground">
                          {group.value}
                        </Combobox.GroupLabel>
                        <Combobox.Collection>{renderOption}</Combobox.Collection>
                      </Combobox.Group>
                    )
                  : renderOption}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>

      {message ? (
        <p
          id={messageId}
          role={error ? "alert" : undefined}
          className={cn(
            "text-caption-1-regular",
            error ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
