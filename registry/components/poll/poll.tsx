"use client";

import { Check } from "lucide-react";
import { useId, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { NumberFlow } from "../number-flow/number-flow";

export interface PollOption {
  id: string;
  label: string;
  /** A line under the label, while choosing. */
  description?: ReactNode;
  icon?: ReactNode;
}

export interface PollProps {
  question: ReactNode;
  description?: ReactNode;
  options: readonly PollOption[];
  /**
   * Everyone else's votes, by option id. The poll counts the person's own vote
   * itself, so the bars move the moment they vote rather than after a round trip.
   */
  votes?: Readonly<Record<string, number>>;
  /** Allow more than one choice: checkboxes instead of radios. */
  multiple?: boolean;
  /** The person's choice, for a poll they have already answered. */
  defaultValue?: readonly string[];
  /** Start on the results: they voted in an earlier visit. */
  defaultVoted?: boolean;
  /** Show the results before voting, too. */
  showResults?: boolean;
  /** Called with the chosen ids. Return a promise and the button waits for it. */
  onVote?: (ids: string[]) => void | Promise<void>;
  submitLabel?: string;
  className?: string;
}

/**
 * Shares that add up to exactly 100. Rounding each one on its own can give 99
 * or 101; this rounds down, then hands the leftover points to the largest
 * remainders.
 */
function shares(counts: number[]): number[] {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (!total) return counts.map(() => 0);
  const exact = counts.map((count) => (count / total) * 100);
  const floored = exact.map(Math.floor);
  let left = 100 - floored.reduce((sum, value) => sum + value, 0);
  const order = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .toSorted((a, b) => b.rest - a.rest);
  for (const { index } of order) {
    if (left <= 0) break;
    floored[index]! += 1;
    left -= 1;
  }
  return floored;
}

/**
 * A question with a vote, and what everyone said.
 *
 * Choosing uses real radios, or checkboxes when `multiple`, so arrow keys,
 * Space and form semantics come from the browser. Voting turns the same rows
 * into results in place: each grows a bar to its share from the left, the
 * percentages roll up and always total 100, and the person's own choice is
 * marked and tinted in the accent. The total is announced once.
 *
 * Built for generative UI: an assistant can render it from a tool call's
 * arguments, and `onVote` is where the answer goes back.
 */
export function Poll({
  question,
  description,
  options,
  votes = {},
  multiple = false,
  defaultValue = [],
  defaultVoted = false,
  showResults = false,
  onVote,
  submitLabel = "Vote",
  className,
}: PollProps) {
  const id = useId();
  const [chosen, setChosen] = useState<string[]>([...defaultValue]);
  const [phase, setPhase] = useState<"choosing" | "sending" | "voted">(
    defaultVoted ? "voted" : "choosing",
  );
  const voted = phase === "voted";
  const results = voted || showResults;

  const counts = options.map(
    (option) => (votes[option.id] ?? 0) + (voted && chosen.includes(option.id) ? 1 : 0),
  );
  const total = counts.reduce((sum, count) => sum + count, 0);
  const percent = shares(counts);
  const leader = Math.max(...counts);

  function toggle(option: string) {
    setChosen((current) =>
      multiple
        ? current.includes(option)
          ? current.filter((entry) => entry !== option)
          : [...current, option]
        : [option],
    );
  }

  async function submit() {
    if (!chosen.length) return;
    setPhase("sending");
    try {
      await onVote?.(chosen);
      setPhase("voted");
    } catch {
      setPhase("choosing");
    }
  }

  return (
    <form
      data-slot="poll"
      data-voted={voted || undefined}
      aria-labelledby={`${id}-question`}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className={cn(
        "flex w-full max-w-md flex-col gap-4 rounded-xl border border-border bg-card lit edge p-4",
        className,
      )}
    >
      <div className="flex flex-col gap-1 px-1">
        <h3 id={`${id}-question`} className="text-body-semibold text-foreground">
          {question}
        </h3>
        {description ? (
          <p className="text-body-2-regular text-muted-foreground">{description}</p>
        ) : null}
      </div>

      <fieldset className="flex flex-col gap-2" disabled={phase !== "choosing"}>
        <legend className="sr-only">{multiple ? "Choose any" : "Choose one"}</legend>
        {options.map((option, index) => {
          const selected = chosen.includes(option.id);
          const mine = voted && selected;
          return (
            <label
              key={option.id}
              data-selected={selected || undefined}
              className={cn(
                "relative isolate flex min-h-12 items-center gap-3 overflow-hidden rounded-xl border px-3.5 py-2.5",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                voted
                  ? "border-border"
                  : selected
                    ? "cursor-pointer border-primary bg-brand-subtle"
                    : "cursor-pointer border-border hover:bg-accent",
                phase === "sending" && "cursor-wait",
              )}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={`${id}-choice`}
                value={option.id}
                checked={selected}
                onChange={() => toggle(option.id)}
                className="sr-only"
              />
              {results ? (
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-0 -z-10 origin-left animate-grow-x transition-[scale] duration-data ease-standard rtl:origin-right",
                    mine ? "bg-brand-subtle" : "bg-muted",
                  )}
                  style={{ scale: `${percent[index]! / 100} 1` }}
                />
              ) : null}

              {voted ? null : <Indicator multiple={multiple} selected={selected} />}
              {option.icon ? (
                <span className="shrink-0 text-muted-foreground [&_svg]:size-4">{option.icon}</span>
              ) : null}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex items-center gap-1.5 text-body-2-medium text-foreground">
                  {option.label}
                  {mine ? (
                    <span className="inline-flex items-center gap-0.5 text-caption-1-medium text-brand-strong">
                      <Check aria-hidden className="size-3.5" />
                      Your vote
                    </span>
                  ) : null}
                </span>
                {option.description && !voted ? (
                  <span className="text-caption-1-regular text-muted-foreground">
                    {option.description}
                  </span>
                ) : null}
              </span>
              {results ? (
                <span
                  className={cn(
                    "shrink-0 animate-fade-in text-body-2-medium tnum",
                    counts[index] === leader && total > 0
                      ? "text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  <NumberFlow value={percent[index]!} format={{ style: "unit", unit: "percent" }} />
                  <span className="sr-only">, {counts[index]} votes</span>
                </span>
              ) : null}
            </label>
          );
        })}
      </fieldset>

      <div className="flex min-h-9 items-center justify-between gap-3 px-1">
        <p aria-live="polite" className="text-caption-1-regular text-muted-foreground tnum">
          {results ? (
            <>
              {total.toLocaleString()} {total === 1 ? "vote" : "votes"}
              {voted ? " · Thanks for voting" : ""}
            </>
          ) : multiple ? (
            "Choose any that apply"
          ) : (
            "Choose one"
          )}
        </p>
        {voted ? null : (
          <Button
            type="submit"
            size="small"
            disabled={!chosen.length}
            loading={phase === "sending"}
          >
            {submitLabel}
          </Button>
        )}
      </div>
    </form>
  );
}

function Indicator({ multiple, selected }: { multiple: boolean; selected: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-4 shrink-0 place-items-center border",
        multiple ? "rounded-sm" : "rounded-full",
        selected
          ? "border-transparent bg-button-primary text-primary-foreground"
          : "border-control-border bg-card well",
      )}
    >
      {selected ? (
        multiple ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-3"
          >
            <path
              d="m5 12.5 5 5 9-10.5"
              pathLength={1}
              strokeDasharray={1}
              className="animate-draw"
            />
          </svg>
        ) : (
          <span className="size-1.5 animate-dot-in rounded-full bg-primary-foreground" />
        )
      ) : null}
    </span>
  );
}
