"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import type { ComponentProps, KeyboardEvent } from "react";

import { cn } from "../../lib/cn";
import { duration, ease } from "../../lib/motion";
import { Avatar, AvatarFallback, AvatarImage, avatarInitials } from "../avatar/avatar";
import { NumberFlow } from "../number-flow/number-flow";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { DEFAULT_BRANCHES, DEFAULT_COMMITS, DEFAULT_PULL_REQUEST } from "./branch-graph-data";
import { branchColor, layoutFor, plural, withResults } from "./branch-graph-layout";
import type { Branch, Commit, PullRequest, Strategy } from "./branch-graph-layout";

export type { Branch, Commit, PullRequest, Strategy } from "./branch-graph-layout";

const STRATEGY_LABELS: Record<Strategy, string> = {
  open: "Before",
  merge: "Merge",
  rebase: "Rebase",
  squash: "Squash",
};
const ALL_STRATEGIES: readonly Strategy[] = ["open", "merge", "rebase", "squash"];

const ROW = 36;
const LANE = 16;
const FIRST_LANE = 26;
const CORNER = 8;

const laneX = (lane: number) => FIRST_LANE + lane * LANE;
const rowY = (row: number) => row * ROW + ROW / 2;

interface Point {
  x: number;
  y: number;
}

/**
 * Parent to child with one rounded corner. A branch leaves its parent sideways
 * and then climbs; a merge climbs first and enters the child sideways. Every
 * path has the same commands, straight ones included, so any edge can morph
 * into any other.
 */
function edgePath(parent: Point, child: Point, merge: boolean) {
  const corner = merge ? { x: parent.x, y: child.y } : { x: child.x, y: parent.y };
  const across = Math.sign(child.x - parent.x) * CORNER;
  const up = across ? CORNER : 0;
  const before = merge ? { x: corner.x, y: corner.y + up } : { x: corner.x - across, y: corner.y };
  const after = merge ? { x: corner.x + across, y: corner.y } : { x: corner.x, y: corner.y - up };
  return `M ${parent.x} ${parent.y} L ${before.x} ${before.y} Q ${corner.x} ${corner.y} ${after.x} ${after.y} L ${child.x} ${child.y}`;
}

export interface BranchGraphProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  /** The history, newest first. */
  commits?: readonly Commit[];
  /** One lane each, in order. The first is the base branch. */
  branches?: readonly Branch[];
  /** The pull request whose landing is previewed. */
  pullRequest?: PullRequest;
  /** Controlled strategy. */
  strategy?: Strategy;
  defaultStrategy?: Strategy;
  onStrategyChange?: (strategy: Strategy) => void;
  /** The previews to offer. Leave out the ones the repository does not allow. */
  strategies?: readonly Strategy[];
}

/**
 * A pull request's history, and what it becomes under each way of landing it.
 *
 * Each strategy is a plain layout of the same commits (`branch-graph-layout.ts`),
 * and this file draws one layout. Every commit and edge stays mounted, so
 * changing strategy only changes numbers and Motion carries each piece to its
 * new place: a rebase lifts the branch off its old parent and plants it on the
 * new one. A commit missing from a layout waits, unseen, at the top of the base
 * lane, which is where the commit replacing it lands. That is all a squash is.
 *
 * Selecting a commit fills the panel below instead of opening a card over the
 * rows, so nothing being compared is ever covered.
 */
export function BranchGraph({
  commits = DEFAULT_COMMITS,
  branches = DEFAULT_BRANCHES,
  pullRequest = DEFAULT_PULL_REQUEST,
  strategy: controlled,
  defaultStrategy = "open",
  onStrategyChange,
  strategies = ALL_STRATEGIES,
  className,
  ...props
}: BranchGraphProps) {
  const id = useId();
  const reduceMotion = useReducedMotion();
  const [uncontrolled, setUncontrolled] = useState<Strategy>(defaultStrategy);
  const [picked, setPicked] = useState<string | null>(null);

  const all = useMemo(
    () => withResults(commits, branches, pullRequest),
    [commits, branches, pullRequest],
  );
  // Without commits on the branch there is nothing to land, only a history.
  const canLand = all.length > commits.length;
  const strategy = canLand ? (controlled ?? uncontrolled) : "open";
  const layout = useMemo(
    () => layoutFor(strategy, all, branches, pullRequest),
    [strategy, all, branches, pullRequest],
  );

  const byId = new Map(all.map((commit) => [commit.id, commit]));
  const rowOf = new Map(layout.order.map((commitId, row) => [commitId, row]));
  // The top row until someone picks another, so landing the pull request shows
  // the commit it created.
  const selectedId = picked !== null && rowOf.has(picked) ? picked : layout.order[0];
  const selected = selectedId === undefined ? undefined : byId.get(selectedId);

  const point = (commitId: string): Point => {
    const row = rowOf.get(commitId);
    return row === undefined
      ? { x: laneX(0), y: rowY(0) }
      : { x: laneX(layout.lane[commitId] ?? 0), y: rowY(row) };
  };

  const base = branches[0]?.name ?? "main";
  const gutter = laneX(Math.max(0, branches.length - 1)) + 20;
  const height = layout.order.length * ROW;
  // One tween for rows, nodes and edges. Springs would drift apart when
  // interrupted, because a path cannot carry velocity the way a number does.
  const travel = { duration: reduceMotion ? 0 : duration.slow, ease: ease.draw };
  const fade = { duration: reduceMotion ? 0 : duration.fast };
  const optionId = (commitId: string) => `${id}-${commitId}`;

  function changeStrategy(next: Strategy) {
    if (controlled === undefined) setUncontrolled(next);
    onStrategyChange?.(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = layout.order.length - 1;
    const row = selectedId === undefined ? 0 : (rowOf.get(selectedId) ?? 0);
    const next = {
      ArrowDown: Math.min(last, row + 1),
      ArrowUp: Math.max(0, row - 1),
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setPicked(layout.order[next] ?? null);
  }

  return (
    <section
      data-slot="branch-graph"
      aria-labelledby={`${id}-title`}
      className={cn(
        "@container w-full min-w-0 overflow-hidden rounded-3xl border border-border bg-card text-foreground lit edge",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-5 pt-5 pb-3">
        <div className="grid min-w-0 gap-0.5">
          <h2 id={`${id}-title`} className="truncate text-title-1-semibold">
            {pullRequest.title}
          </h2>
          <p className="truncate text-caption-1-regular text-muted-foreground tnum">
            #{pullRequest.number} · {pullRequest.branch} into {base}
          </p>
        </div>
        {canLand && strategies.length > 1 ? (
          <SegmentedControl
            size="sm"
            label="Merge strategy"
            options={strategies.map((value) => ({ value, label: STRATEGY_LABELS[value] }))}
            value={strategy}
            onValueChange={(next) => changeStrategy(next as Strategy)}
            className="@max-lg:w-full @max-lg:[&>button]:flex-1"
          />
        ) : null}
      </header>

      <div className="flex items-baseline justify-between gap-4 px-5 pb-4 text-body-2-regular text-muted-foreground">
        <p aria-live="polite">{layout.summary}</p>
        <p className="shrink-0">
          <NumberFlow value={layout.onBase} duration={duration.slow * 1000} />{" "}
          {layout.onBase === 1 ? "commit" : "commits"} on {base}
        </p>
      </div>

      <div className="border-y border-border py-2">
        <motion.div
          role="listbox"
          tabIndex={0}
          aria-label="Commits, newest first"
          aria-activedescendant={selectedId === undefined ? undefined : optionId(selectedId)}
          onKeyDown={onKeyDown}
          initial={false}
          animate={{ height }}
          transition={travel}
          // The focus ring is drawn by a layer above the rows; the list's own
          // outline would be covered by the opaque ones.
          className="relative outline-none after:pointer-events-none after:absolute after:inset-0 after:z-3 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus-ring"
        >
          {all.map((commit) => {
            const row = rowOf.get(commit.id);
            const visible = row !== undefined;
            const hash = layout.hash[commit.id] ?? commit.hash;
            return (
              <motion.div
                key={commit.id}
                id={optionId(commit.id)}
                // Rows keep their DOM order while they move, so their position
                // in the list is stated rather than implied.
                role={visible ? "option" : undefined}
                aria-hidden={visible ? undefined : true}
                aria-selected={visible ? commit.id === selectedId : undefined}
                aria-posinset={visible ? row + 1 : undefined}
                aria-setsize={visible ? layout.order.length : undefined}
                onClick={() => setPicked(commit.id)}
                initial={false}
                animate={{ y: (row ?? 0) * ROW, opacity: visible ? 1 : 0 }}
                transition={{ y: travel, opacity: fade }}
                style={{ paddingInlineStart: gutter }}
                className={cn(
                  "absolute inset-x-0 top-0 flex h-9 cursor-pointer items-center gap-4 pe-5 text-caption-1-regular text-muted-foreground",
                  // The branch's rows are opaque and on top: they are the ones
                  // that travel, and they pass over the rows they overtake.
                  commit.branch === pullRequest.branch && "z-1 bg-card",
                  commit.id === selectedId ? "bg-brand-subtle" : "hover:bg-accent",
                  !visible && "pointer-events-none",
                )}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <span
                    className={cn(
                      "min-w-0 truncate text-body-2-regular",
                      commit.id === selectedId ? "text-brand-strong" : "text-foreground",
                    )}
                  >
                    {commit.message}
                  </span>
                  {layout.refs[commit.id]?.map((name) => (
                    <BranchRef key={name} name={name} color={branchColor(branches, name)} />
                  ))}
                </span>
                <span className="w-28 truncate @max-2xl:hidden">{commit.author.name}</span>
                <span key={hash} className="animate-fade-in font-mono @max-md:hidden">
                  {hash}
                </span>
                <span className="w-14 text-end whitespace-nowrap tnum @max-lg:hidden">
                  {commit.date}
                </span>
              </motion.div>
            );
          })}

          <svg
            aria-hidden
            width={gutter}
            className="pointer-events-none absolute start-0 top-0 z-2 h-full overflow-visible rtl:-scale-x-100"
          >
            {all.flatMap((commit) =>
              commit.parents.map((_, index) => {
                const parent = layout.parents[commit.id]?.[index];
                // History is often cut short; a parent outside it has no edge.
                if (parent === undefined || !byId.has(parent)) return null;
                const merge = index > 0;
                const source = merge ? (byId.get(parent) ?? commit) : commit;
                return (
                  <motion.path
                    key={`${commit.id}-${index}`}
                    initial={false}
                    animate={{
                      d: edgePath(point(parent), point(commit.id), merge),
                      opacity: rowOf.has(commit.id) ? 1 : 0,
                    }}
                    transition={travel}
                    fill="none"
                    stroke={branchColor(branches, source.branch)}
                    strokeWidth={2}
                  />
                );
              }),
            )}
            {all.map((commit) => {
              const { x, y } = point(commit.id);
              const color = branchColor(branches, commit.branch);
              const merge = commit.parents.length > 1;
              return (
                <motion.circle
                  key={commit.id}
                  initial={false}
                  animate={{ cx: x, cy: y, opacity: rowOf.has(commit.id) ? 1 : 0 }}
                  transition={travel}
                  r={merge ? 4 : 5}
                  // A merge is hollow: a joint in the line, not work of its own.
                  fill={merge ? "var(--card)" : color}
                  stroke={color}
                  strokeWidth={merge ? 2 : 0}
                />
              );
            })}
          </svg>
        </motion.div>
      </div>

      {selected ? (
        <CommitDetail
          commit={selected}
          hash={layout.hash[selected.id] ?? selected.hash}
          parents={(layout.parents[selected.id] ?? []).flatMap((parentId) =>
            rowOf.has(parentId) ? [{ id: parentId, hash: layout.hash[parentId] ?? "" }] : [],
          )}
          onSelect={setPicked}
        />
      ) : null}
    </section>
  );
}

function BranchRef({ name, color }: { name: string; color: string }) {
  return (
    <span
      className="inline-flex h-5 min-w-0 shrink-0 animate-fade-in items-center gap-1.5 rounded-sm border px-1.5 text-caption-2-medium text-foreground @max-lg:max-w-24"
      style={{
        backgroundColor: `color-mix(in oklab, ${color} 12%, var(--card))`,
        borderColor: `color-mix(in oklab, ${color} 32%, var(--border))`,
      }}
    >
      <span
        aria-hidden
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span className="truncate">{name}</span>
    </span>
  );
}

function CommitDetail({
  commit,
  hash,
  parents,
  onSelect,
}: {
  commit: Commit;
  hash: string;
  parents: { id: string; hash: string }[];
  onSelect: (id: string) => void;
}) {
  const { additions = 0, deletions = 0, files } = commit;

  return (
    <div data-slot="branch-graph-detail" className="grid gap-3 px-5 py-4">
      <div className="grid gap-1">
        <p className="truncate text-body-medium">{commit.message}</p>
        {/* Where a description is likely to wrap, both lines are reserved so that
            arrowing through the list does not make the panel jump. */}
        <p className="line-clamp-2 min-h-9 @2xl:min-h-0 text-body-2-regular text-muted-foreground">
          {commit.body ?? "No description."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-caption-1-regular text-muted-foreground">
        <span className="flex items-center gap-2">
          <Avatar size="sm" aria-hidden>
            {commit.author.avatar ? <AvatarImage src={commit.author.avatar} alt="" /> : null}
            <AvatarFallback>{avatarInitials(commit.author.name)}</AvatarFallback>
          </Avatar>
          <span className="text-foreground">{commit.author.name}</span>
          <span className="tnum">{commit.date}</span>
        </span>

        <span className="font-mono">
          {hash === commit.hash ? null : (
            <>
              <span className="sr-only">Rewritten from </span>
              <s className="text-text-tertiary">{commit.hash}</s>{" "}
              <span className="sr-only">to </span>
            </>
          )}
          <span className="text-foreground">{hash}</span>
        </span>

        {parents.length > 0 ? (
          <span className="flex items-center gap-1.5">
            {parents.length > 1 ? "Parents" : "Parent"}
            {parents.map((parent) => (
              <button
                key={parent.id}
                type="button"
                onClick={() => onSelect(parent.id)}
                className="cursor-pointer rounded-sm font-mono text-brand-strong hover:underline"
              >
                {parent.hash}
              </button>
            ))}
          </span>
        ) : null}

        <span className="ms-auto flex items-center gap-2 tnum">
          {files === undefined ? null : <span>{plural(files, "file")}</span>}
          <span className="text-success-strong">
            +{additions}
            <span className="sr-only"> added</span>
          </span>
          <span className="text-destructive-strong">
            −{deletions}
            <span className="sr-only"> removed</span>
          </span>
        </span>
      </div>
    </div>
  );
}
