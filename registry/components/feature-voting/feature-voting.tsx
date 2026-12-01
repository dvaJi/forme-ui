"use client";

import { ChevronUp } from "lucide-react";
import { useId, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { Badge } from "../badge/badge";
import type { BadgeVariant } from "../badge/badge";
import { NumberFlow } from "../number-flow/number-flow";

export interface FeatureRequest {
  id: string;
  title: string;
  description?: ReactNode;
  /** Everyone else's votes. The list counts the person's own. */
  votes: number;
  /** Where it stands: "Planned", "In progress", "Shipped". */
  status?: { label: string; variant?: BadgeVariant };
}

export interface FeatureVotingProps {
  features: readonly FeatureRequest[];
  /** Ids the person has already voted for, from an earlier visit. */
  defaultVoted?: readonly string[];
  /** Called on every vote and every vote taken back. */
  onVoteChange?: (id: string, voted: boolean) => void;
  /** Order by votes, most first. Taken once, when the list mounts. */
  sortByVotes?: boolean;
  /** Stop voting, e.g. for someone not signed in. The counts still show. */
  disabled?: boolean;
  className?: string;
}

/**
 * A list of feature requests to upvote.
 *
 * Each row has a vote button with its count; pressing it is a toggle
 * (`aria-pressed`), the chevron nudges up and the count rolls. The list counts
 * the person's own vote locally, so it lands immediately, and reports each
 * change through `onVoteChange` for your server to record.
 *
 * Sorting by votes happens once, when the list mounts, and never while it is
 * being used. A list that re-sorts on every vote moves the row out from under
 * the pointer that just pressed it.
 */
export function FeatureVoting({
  features,
  defaultVoted = [],
  onVoteChange,
  sortByVotes = false,
  disabled = false,
  className,
}: FeatureVotingProps) {
  const id = useId();
  const [voted, setVoted] = useState(() => new Set(defaultVoted));
  // Captured on mount on purpose; see the note above.
  const [order] = useState(() => {
    const ids = features.map((feature) => feature.id);
    if (!sortByVotes) return ids;
    const count = (key: string) =>
      (features.find((feature) => feature.id === key)?.votes ?? 0) +
      (defaultVoted.includes(key) ? 1 : 0);
    return ids.toSorted((a, b) => count(b) - count(a));
  });
  const rows = [
    ...order.flatMap((key) => features.filter((feature) => feature.id === key)),
    ...features.filter((feature) => !order.includes(feature.id)),
  ];

  function toggle(key: string) {
    const next = !voted.has(key);
    setVoted((current) => {
      const copy = new Set(current);
      if (next) copy.add(key);
      else copy.delete(key);
      return copy;
    });
    onVoteChange?.(key, next);
  }

  return (
    <ul
      data-slot="feature-voting"
      className={cn(
        "flex flex-col divide-y divide-border rounded-xl border border-border bg-card lit edge",
        className,
      )}
    >
      {rows.map((feature) => {
        const mine = voted.has(feature.id);
        const count = feature.votes + (mine ? 1 : 0);
        const titleId = `${id}-${feature.id}`;
        return (
          <li key={feature.id} className="flex items-start gap-3.5 p-4">
            <button
              type="button"
              aria-pressed={mine}
              aria-describedby={titleId}
              aria-label={mine ? `Remove your vote, ${count} votes` : `Upvote, ${count} votes`}
              disabled={disabled}
              onClick={() => toggle(feature.id)}
              className={cn(
                "group/vote flex w-12 shrink-0 cursor-pointer flex-col items-center gap-0.5 rounded-md border py-1.5",
                "disabled:cursor-not-allowed disabled:opacity-60",
                mine
                  ? "border-primary bg-brand-subtle text-brand-strong"
                  : "border-button-secondary bg-button-secondary text-foreground hover:border-control-border-hover/60 active:border-control-border-active/40",
              )}
            >
              <ChevronUp
                aria-hidden
                className={cn(
                  "size-4 transition-[translate] duration-standard ease-standard",
                  mine ? "-translate-y-0.5" : "group-[:hover:enabled]/vote:-translate-y-0.5",
                )}
              />
              <NumberFlow value={count} className="text-caption-1-semibold tnum" aria-hidden />
            </button>
            <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <p id={titleId} className="text-body-2-medium text-foreground">
                  {feature.title}
                </p>
                {feature.status ? (
                  <Badge size="sm" variant={feature.status.variant ?? "neutral"}>
                    {feature.status.label}
                  </Badge>
                ) : null}
              </div>
              {feature.description ? (
                <p className="text-body-2-regular text-muted-foreground">{feature.description}</p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
