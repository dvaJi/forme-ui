export interface Commit {
  id: string;
  hash: string;
  message: string;
  body?: string;
  /** The branch the commit was made on. Decides its lane and colour. */
  branch: string;
  /** Parent ids, first parent first. Two or more make it a merge. */
  parents: string[];
  author: { name: string; avatar?: string };
  /** Preformatted: "3h ago". */
  date: string;
  additions?: number;
  deletions?: number;
  files?: number;
}

export interface Branch {
  name: string;
  /** Any CSS colour. Defaults to neutral for the base branch and the chart ramp for the rest. */
  color?: string;
}

export interface PullRequest {
  number: number;
  title: string;
  /** The branch being merged into the base. */
  branch: string;
}

export type Strategy = "open" | "merge" | "rebase" | "squash";

export interface GraphLayout {
  /** Visible commit ids, top to bottom. */
  order: string[];
  /** Every commit's lane, hash and parents under this strategy. */
  lane: Record<string, number>;
  hash: Record<string, string>;
  parents: Record<string, string[]>;
  /** The branch names pointing at a commit. */
  refs: Record<string, string[]>;
  /** How many commits the base branch can reach. */
  onBase: number;
  summary: string;
}

export const MERGE_ID = "pr-merge";
export const SQUASH_ID = "pr-squash";

// The base branch is neutral, so blue keeps meaning "selected" and colour in the
// graph means "work that is not on main yet". `chart-1` is left out for the same
// reason: it sits too close to the accent.
const LANE_COLORS = ["var(--chart-2)", "var(--chart-4)", "var(--chart-3)", "var(--chart-5)"];

export function branchColor(branches: readonly Branch[], name: string): string {
  const index = branches.findIndex((branch) => branch.name === name);
  if (index < 0) return "var(--text-tertiary)";
  return (
    branches[index]?.color ??
    (index === 0 ? "var(--text-tertiary)" : LANE_COLORS[(index - 1) % LANE_COLORS.length]!)
  );
}

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** A stand-in for the hash git would write: stable, so it never changes between renders. */
function rewriteHash(hash: string): string {
  let value = 2166136261;
  for (const character of `rewritten ${hash}`) {
    value = Math.imul(value ^ character.charCodeAt(0), 16777619);
  }
  return (value >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

function pullRequestCommits(commits: readonly Commit[], pullRequest: PullRequest) {
  return commits.filter((commit) => commit.branch === pullRequest.branch);
}

/** The history plus the two commits that only exist once the pull request lands. */
export function withResults(
  commits: readonly Commit[],
  branches: readonly Branch[],
  pullRequest: PullRequest,
): Commit[] {
  const base = branches[0]?.name ?? "main";
  const own = pullRequestCommits(commits, pullRequest);
  const head = own[0];
  const baseHead = commits.find((commit) => commit.branch === base);
  if (!head || !baseHead) return [...commits];

  const total = (field: "additions" | "deletions" | "files") =>
    own.reduce((sum, commit) => sum + (commit[field] ?? 0), 0);
  const result = {
    author: head.author,
    date: "now",
    additions: total("additions"),
    deletions: total("deletions"),
    files: total("files"),
  };

  return [
    {
      ...result,
      id: MERGE_ID,
      hash: rewriteHash(`${head.hash} merge`),
      message: `Merge #${pullRequest.number} from ${pullRequest.branch}`,
      body: `Joins the two lines. Its first parent is ${base}, its second is ${pullRequest.branch}.`,
      branch: base,
      parents: [baseHead.id, head.id],
    },
    {
      ...result,
      id: SQUASH_ID,
      hash: rewriteHash(`${head.hash} squash`),
      message: `${pullRequest.title} (#${pullRequest.number})`,
      body: own
        .map((commit) => commit.message)
        .toReversed()
        .join(" · "),
      branch: pullRequest.branch,
      parents: [baseHead.id],
    },
    ...commits,
  ];
}

/**
 * The same commits arranged for one strategy. Pure: a strategy never edits a
 * commit, it only decides which are visible, in what order and lane, and what
 * each one's parents and hash would be. `commits` comes from `withResults`.
 */
export function layoutFor(
  strategy: Strategy,
  commits: readonly Commit[],
  branches: readonly Branch[],
  pullRequest: PullRequest,
): GraphLayout {
  const base = branches[0]?.name ?? "main";
  const history = commits.filter((commit) => commit.id !== MERGE_ID && commit.id !== SQUASH_ID);
  const own = pullRequestCommits(history, pullRequest);
  const rest = history.filter((commit) => commit.branch !== pullRequest.branch);
  const ids = (list: readonly Commit[]) => list.map((commit) => commit.id);

  const head = own[0]?.id;
  const oldest = own.at(-1);
  const baseHead = history.find((commit) => commit.branch === base)?.id;

  const lane: Record<string, number> = {};
  const hash: Record<string, string> = {};
  const parents: Record<string, string[]> = {};
  for (const commit of commits) {
    lane[commit.id] = Math.max(
      0,
      branches.findIndex((branch) => branch.name === commit.branch),
    );
    hash[commit.id] = commit.hash;
    parents[commit.id] = commit.parents;
  }
  lane[SQUASH_ID] = 0;

  const reachable = (from: string | undefined) => {
    const seen = new Set<string>();
    const queue = from ? [from] : [];
    for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
      const next = parents[id];
      if (seen.has(id) || !next) continue;
      seen.add(id);
      queue.push(...next);
    }
    return seen;
  };

  let order = ids(history);
  let baseTip: string | undefined = baseHead;
  let branchTip: string | undefined = head;
  let summary = "";

  if (strategy === "merge") {
    order = [MERGE_ID, ...order];
    baseTip = MERGE_ID;
    summary = `Adds a merge commit. Both lines of history stay as they were.`;
  } else if (strategy === "rebase") {
    order = [...ids(own), ...ids(rest)];
    baseTip = head;
    for (const commit of own) {
      lane[commit.id] = 0;
      hash[commit.id] = rewriteHash(commit.hash);
    }
    if (oldest?.parents.length && baseHead) {
      parents[oldest.id] = [baseHead, ...oldest.parents.slice(1)];
    }
    summary = `Replays ${plural(own.length, "commit")} on top of ${base} with new hashes. One straight line.`;
  } else if (strategy === "squash") {
    order = [SQUASH_ID, ...ids(rest)];
    baseTip = SQUASH_ID;
    branchTip = undefined;
    summary = `Folds ${plural(own.length, "commit")} into one on ${base}.`;
  } else if (head) {
    const onBranch = reachable(head);
    const onBase = reachable(baseHead);
    const ahead = [...onBranch].filter((id) => !onBase.has(id)).length;
    const behind = [...onBase].filter((id) => !onBranch.has(id)).length;
    summary = `${pullRequest.branch} is ${ahead} ahead of ${base} and ${behind} behind.`;
  }

  const refs: Record<string, string[]> = {};
  if (baseTip) refs[baseTip] = [base];
  if (branchTip) refs[branchTip] = [...(refs[branchTip] ?? []), pullRequest.branch];

  return { order, lane, hash, parents, refs, onBase: reachable(baseTip).size, summary };
}
