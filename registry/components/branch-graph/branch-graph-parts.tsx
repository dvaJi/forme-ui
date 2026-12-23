import { GitCommitHorizontal, GitMerge } from "lucide-react";
import type { CSSProperties, PointerEvent as ReactPointerEvent, RefObject } from "react";

import { cn } from "../../lib/cn";
import { MERGE_ID, ROW_HEIGHT, type Commit } from "./branch-graph-data";
import { initialsFor, pluralize } from "./branch-graph-math";
import type { BranchGraphModel, GraphTag } from "./branch-graph-model";

function describeCommit(commit: Commit, hash: string, tags: readonly GraphTag[]) {
  const stats: string[] = [];
  if (commit.additions !== undefined) stats.push(pluralize(commit.additions, "addition"));
  if (commit.deletions !== undefined) stats.push(pluralize(commit.deletions, "deletion"));
  if (commit.files !== undefined) stats.push(pluralize(commit.files, "file"));
  const here = tags.length ? `. ${tags.map((tag) => tag.name).join(" and ")} points here` : "";
  return `${commit.message}. ${hash} by ${commit.author.name}, ${commit.date}. ${stats.join(", ")}${here}.`;
}

export interface CommitRowProps {
  id: string;
  commit: Commit;
  /** Row index in the open layout; the row starts there before its first animation. */
  openRow: number;
  visible: boolean;
  active: boolean;
  dimmed: boolean;
  tags: readonly GraphTag[];
  hash: string;
  rowDomId: string | undefined;
  rowRef: (element: HTMLDivElement | null) => void;
  hashRef: (element: HTMLSpanElement | null) => void;
  onHover: (id: string) => void;
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
}

/**
 * One commit in the list. Not memoised on purpose: the engine animates it by
 * writing inline styles straight to these elements, and a re-render with the
 * same props does not touch them.
 */
export function CommitRow({
  id,
  commit,
  openRow,
  visible,
  active,
  dimmed,
  tags,
  hash,
  rowDomId,
  rowRef,
  hashRef,
  onHover,
  onPointerDown,
}: CommitRowProps) {
  const isMerge = id === MERGE_ID || (commit.parents?.length ?? 0) > 1;

  return (
    <div
      ref={rowRef}
      id={rowDomId}
      role={visible ? "option" : undefined}
      aria-selected={visible ? active : undefined}
      aria-hidden={!visible || undefined}
      aria-label={visible ? describeCommit(commit, hash, tags) : undefined}
      data-active={active ? "" : undefined}
      data-dim={dimmed ? "" : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onHover(id);
      }}
      onPointerDown={onPointerDown}
      style={{ transform: `translate3d(0, ${ROW_HEIGHT * openRow}px, 0)`, opacity: 0 }}
      className={cn(
        "absolute top-1.5 right-1 left-1 z-1 grid h-11 items-center gap-3 rounded-xl pr-3 pl-[calc(var(--bg-gutter)_-_4px)] text-body-2-regular",
        "grid-cols-[minmax(0,1fr)_auto_64px_88px] [transform-origin:50%_50%] [--lift:0] will-change-[transform,opacity]",
        "@max-2xl:grid-cols-[minmax(0,1fr)_auto_64px]",
        "@max-lg:grid-cols-[minmax(0,1fr)_60px] @max-lg:gap-2 @max-lg:pr-2",
        "@max-sm:grid-cols-[minmax(0,1fr)]",
        // The hover wash and the lifted surface are pseudo-elements so that the
        // engine's `--lift` and `data-active` can drive them without React.
        "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-muted before:opacity-0 before:transition-opacity before:duration-fast before:ease-standard data-[active]:before:opacity-100",
        "after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] after:bg-popover after:opacity-[var(--lift)] after:shadow-overlay after:ring-1 after:ring-line after:ring-inset",
        "[&>*]:transition-opacity [&>*]:duration-standard [&>*]:ease-standard [&[data-dim]>*]:opacity-[0.42]",
      )}
    >
      <span className="flex min-w-0 items-center gap-2 text-foreground">
        {isMerge ? (
          <GitMerge aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        ) : null}
        <span className="min-w-0 truncate @max-lg:min-w-16">{commit.message}</span>
        {tags.length ? (
          <span className="ml-auto flex shrink-0 animate-tag-in gap-1 pl-2 [animation-delay:350ms]">
            {tags.map((tag, index) => (
              <span
                key={tag.name}
                className={cn(
                  "inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-full px-2 text-caption-2-medium whitespace-nowrap before:size-1.5 before:shrink-0 before:rounded-full before:bg-[var(--tag)] before:content-['']",
                  index > 0 && "@max-lg:w-[22px] @max-lg:justify-center @max-lg:px-0",
                )}
                style={
                  {
                    "--tag": tag.color,
                    backgroundColor: "color-mix(in oklab, var(--tag) 12%, transparent)",
                    color: "color-mix(in oklab, var(--tag) 78%, var(--foreground))",
                  } as CSSProperties
                }
              >
                <span className={cn(index > 0 && "@max-lg:hidden")}>{tag.name}</span>
              </span>
            ))}
          </span>
        ) : null}
      </span>

      <span className="flex shrink-0 @max-lg:hidden">
        {commit.author.avatar ? (
          // oxlint-disable-next-line nextjs/no-img-element
          <img
            src={commit.author.avatar}
            alt=""
            width={20}
            height={20}
            decoding="async"
            draggable={false}
            className="size-5 rounded-full object-cover ring-1 ring-border"
          />
        ) : (
          <span className="grid size-5 place-items-center rounded-full bg-muted text-caption-2-medium text-muted-foreground ring-1 ring-border">
            {initialsFor(commit.author.name)}
          </span>
        )}
      </span>

      <span
        ref={hashRef}
        className="font-mono text-caption-1-regular tracking-normal text-muted-foreground tabular-nums data-[flash]:animate-hash-flash @max-sm:hidden"
      />
      <span className="text-right text-caption-1-regular whitespace-nowrap text-muted-foreground tabular-nums @max-2xl:hidden">
        {commit.date}
      </span>
    </div>
  );
}

function DiffBlocks({ add, del }: { add: number; del: number }) {
  const total = add + del;
  const additions = total ? Math.round((add / total) * 5) : 0;
  const deletions = total ? Math.min(5 - additions, Math.round((del / total) * 5)) : 0;

  return (
    <span aria-hidden="true" className="inline-flex gap-0.5">
      {[0, 1, 2, 3, 4].map((index) => (
        <span
          key={index}
          className={cn(
            "size-[7px] rounded-[2px] bg-border",
            index < additions
              ? "bg-success"
              : index < additions + deletions
                ? "bg-destructive"
                : undefined,
          )}
        />
      ))}
    </span>
  );
}

export interface CommitCardProps {
  cardWrapRef: RefObject<HTMLDivElement | null>;
  open: boolean;
  above: boolean;
  commit: Commit | null;
  hash: string;
  session: number;
}

export function CommitCard({ cardWrapRef, open, above, commit, hash, session }: CommitCardProps) {
  return (
    <div
      ref={cardWrapRef}
      data-open={open ? "" : undefined}
      data-above={above ? "" : undefined}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 left-[calc(var(--bg-gutter)_-_8px)] z-[6] w-[min(340px,calc(100%_-_var(--bg-gutter)))]",
        open ? "opacity-100" : "opacity-0 transition-opacity duration-fast ease-exit",
      )}
    >
      {commit ? (
        // Keyed on the session so the entrance replays only when the card opens
        // fresh — moving between rows keeps the same card.
        <div
          key={session}
          className={cn(
            "floating grid gap-2 rounded-xl px-4 py-3",
            above ? "origin-[24px_100%] animate-card-in-above" : "origin-[24px_0] animate-card-in",
          )}
        >
          <div className="text-body-2-medium text-foreground">{commit.message}</div>
          {commit.body ? (
            <p className="m-0 text-body-2-regular text-muted-foreground">{commit.body}</p>
          ) : null}

          <div className="flex min-w-0 items-center gap-2 text-caption-1-regular text-muted-foreground">
            {commit.author.avatar ? (
              // oxlint-disable-next-line nextjs/no-img-element
              <img
                src={commit.author.avatar}
                alt=""
                width={20}
                height={20}
                decoding="async"
                draggable={false}
                className="size-5 shrink-0 rounded-full object-cover ring-1 ring-border"
              />
            ) : (
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-muted text-caption-2-medium text-muted-foreground ring-1 ring-border">
                {initialsFor(commit.author.name)}
              </span>
            )}
            <span className="min-w-0 truncate whitespace-nowrap text-foreground">
              {commit.author.name}
            </span>
            <span className="whitespace-nowrap before:mr-2 before:content-['·']">
              {commit.date}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-2 text-caption-1-regular tabular-nums">
            <span className="inline-flex items-center gap-1 font-mono tracking-normal text-muted-foreground">
              <GitCommitHorizontal aria-hidden className="size-3.5" />
              {hash}
            </span>
            <span className="inline-flex items-center gap-2">
              {commit.additions !== undefined ? (
                <span className="text-success">+{commit.additions}</span>
              ) : null}
              {commit.deletions !== undefined ? (
                <span className="text-destructive">−{commit.deletions}</span>
              ) : null}
              <DiffBlocks add={commit.additions ?? 0} del={commit.deletions ?? 0} />
            </span>
            {commit.files !== undefined ? (
              <span className="ml-auto text-muted-foreground">
                {pluralize(commit.files, "file")}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export interface GraphSvgProps {
  model: BranchGraphModel;
  width: number;
  edgeRefs: RefObject<Map<string, SVGPathElement>>;
  ringRefs: RefObject<Map<string, SVGCircleElement>>;
  nodeRefs: RefObject<Map<string, SVGGElement>>;
  activeBranch: string | undefined;
}

/**
 * The graph layer: edges, landing rings and nodes. Every path and node is
 * written by the engine through refs; React only creates the elements and
 * gives each one its colour.
 */
export function GraphSvg({
  model,
  width,
  edgeRefs,
  ringRefs,
  nodeRefs,
  activeBranch,
}: GraphSvgProps) {
  return (
    <svg
      className="pointer-events-none absolute top-0 left-0 z-[4] h-full overflow-visible"
      width={width}
      aria-hidden="true"
      focusable="false"
    >
      <g>
        {model.edges.map((edge) => {
          const dim =
            Boolean(activeBranch) &&
            model.commits[edge.child]?.branch !== activeBranch &&
            model.commits[edge.parent]?.branch !== activeBranch;
          return (
            <path
              key={edge.key}
              ref={(element) => {
                if (element) edgeRefs.current.set(edge.key, element);
                else edgeRefs.current.delete(edge.key);
              }}
              className={cn(
                "fill-none stroke-2 [stroke-linecap:round] transition-[stroke-opacity] duration-standard ease-standard",
                dim && "[stroke-opacity:0.28]",
              )}
              style={{ stroke: edge.color }}
              pathLength={1}
              opacity={0}
            />
          );
        })}
      </g>

      <g>
        {model.ids.map((id) => (
          <circle
            key={id}
            ref={(element) => {
              if (element) ringRefs.current.set(id, element);
              else ringRefs.current.delete(id);
            }}
            className="fill-none [stroke-width:1.5]"
            style={{ stroke: model.colorOf[id] }}
            r={5}
            opacity={0}
          />
        ))}
      </g>

      <g>
        {model.ids.map((id) => {
          const commit = model.commits[id];
          if (!commit) return null;
          const isMerge = id === MERGE_ID || (commit.parents?.length ?? 0) > 1;
          const dim = Boolean(activeBranch) && commit.branch !== activeBranch;

          return (
            <g
              key={id}
              className={cn(
                "transition-opacity duration-standard ease-standard",
                dim && "opacity-[0.35]",
              )}
            >
              <g
                ref={(element) => {
                  if (element) nodeRefs.current.set(id, element);
                  else nodeRefs.current.delete(id);
                }}
                opacity={0}
              >
                <circle className="fill-background" r={8} />
                <circle
                  r={isMerge ? 4.25 : 5}
                  strokeWidth={isMerge ? 2 : 0}
                  style={{
                    // A merge commit is a ring, not a dot: same colour, hollow
                    // middle, so the history shows where two lines joined.
                    fill: isMerge ? "var(--card)" : model.colorOf[id],
                    stroke: model.colorOf[id],
                  }}
                />
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
