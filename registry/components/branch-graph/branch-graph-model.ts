import {
  LANE_COLORS,
  MERGE_ID,
  SQUASH_ID,
  STRATEGIES,
  type Branch,
  type Commit,
  type PullRequest,
  type Strategy,
} from "./branch-graph-data";
import { pluralize, variantHash } from "./branch-graph-math";

export interface GraphPlace {
  row: number;
  lane: number;
  vis: boolean;
}

export interface GraphTag {
  name: string;
  color: string;
}

export interface GraphEdge {
  key: string;
  child: string;
  parent: string;
  merge: boolean;
  color: string;
}

export interface GraphLayout {
  order: string[];
  place: Record<string, GraphPlace>;
  /** The hash each commit shows in this layout (a rebase rewrites them). */
  hash: Record<string, string>;
  tags: Record<string, GraphTag[]>;
  /** Edge keys present in this layout. */
  edges: Set<string>;
  summary: string;
}

export interface BranchGraphModel {
  /** Every commit by id, including the synthetic merge and squash commits. */
  commits: Record<string, Commit>;
  ids: string[];
  branchCommitIds: Set<string>;
  lanes: number;
  colorOf: Record<string, string>;
  layouts: Record<Strategy, GraphLayout>;
  edges: GraphEdge[];
  available: Strategy[];
  base: string;
  head: string;
  initial: string[];
}

/**
 * Derives the four previews from one history.
 *
 * Nothing here mutates a commit: every layout is a projection of the same list
 * — order, lane, visibility, hashes, tags — so the animation can interpolate
 * between any two of them without the model knowing what a node is.
 *
 * The two synthetic commits are the strategies themselves: a merge is a commit
 * with two parents, and a squash is one commit on the base branch whose body is
 * the branch's messages. Rebase rewrites the branch hashes but keeps the ids, so
 * a node that flies between lanes is still the same commit as far as the graph
 * is concerned.
 */
export function buildBranchGraphModel(
  commits: readonly Commit[],
  branches: readonly Branch[],
  pullRequest: PullRequest,
): BranchGraphModel {
  const base = branches[0]?.name ?? "main";
  const laneIndex: Record<string, number> = {};
  const laneColors: Record<string, string> = {};

  branches.forEach((branch, index) => {
    laneIndex[branch.name] = index;
    laneColors[branch.name] =
      branch.color ?? LANE_COLORS[index % LANE_COLORS.length] ?? LANE_COLORS[0];
  });

  const colorFor = (branch: string): string => laneColors[branch] ?? LANE_COLORS[0];
  const laneFor = (branch: string): number => laneIndex[branch] ?? 0;

  const commitsById: Record<string, Commit> = {};
  for (const commit of commits) commitsById[commit.id] = commit;

  const branchCommits = commits.filter(
    (commit) => commit.branch === pullRequest.branch && commit.branch !== base,
  );
  const branchCommitIds = new Set(branchCommits.map((commit) => commit.id));
  const otherCommits = commits.filter((commit) => !branchCommitIds.has(commit.id));
  const baseHead = otherCommits.find((commit) => commit.branch === base) ?? otherCommits[0];
  const firstBranchCommit = branchCommits[0];
  const lastBranchCommit = branchCommits[branchCommits.length - 1];

  const sum = (field: "additions" | "deletions" | "files") =>
    branchCommits.reduce((total, commit) => total + (commit[field] ?? 0), 0);

  if (firstBranchCommit) {
    commitsById[MERGE_ID] = {
      id: MERGE_ID,
      hash: variantHash(firstBranchCommit.hash, 3),
      message: `Merge pull request #${pullRequest.number} from ${pullRequest.branch}`,
      body: `Brings ${pluralize(branchCommits.length, "commit")} from ${pullRequest.branch} into ${base} and keeps them as they are.`,
      branch: base,
      parents: [baseHead?.id ?? "", firstBranchCommit.id].filter(Boolean),
      author: firstBranchCommit.author,
      date: "Just now",
      additions: sum("additions"),
      deletions: sum("deletions"),
      files: sum("files"),
    };

    commitsById[SQUASH_ID] = {
      id: SQUASH_ID,
      hash: variantHash(firstBranchCommit.hash, 11),
      message: `${pullRequest.title} (#${pullRequest.number})`,
      body: `${branchCommits
        .toReversed()
        .map((commit) => commit.message)
        .join(". ")}.`,
      branch: pullRequest.branch,
      parents: baseHead ? [baseHead.id] : [],
      author: firstBranchCommit.author,
      date: "Just now",
      additions: sum("additions"),
      deletions: sum("deletions"),
      files: sum("files"),
    };
  }

  const ids = [
    ...commits.map((commit) => commit.id),
    ...(firstBranchCommit ? [MERGE_ID, SQUASH_ID] : []),
  ];
  const colorOf: Record<string, string> = {};
  for (const id of ids) colorOf[id] = colorFor(commitsById[id]!.branch);

  const edgeMap = new Map<string, GraphEdge>();

  /** Every commit reachable from `startId` by following parents. */
  const ancestors = (startId: string | undefined) => {
    const seen = new Set<string>();
    const stack = startId ? [startId] : [];
    while (stack.length) {
      const id = stack.pop()!;
      const commit = commitsById[id];
      if (seen.has(id) || !commit) continue;
      seen.add(id);
      for (const parent of commit.parents ?? []) stack.push(parent);
    }
    return seen;
  };

  const buildLayout = (strategy: Strategy): GraphLayout => {
    const parents: Record<string, string[]> = {};
    const hashes: Record<string, string> = {};
    const lanes: Record<string, number> = {};

    for (const id of ids) {
      const commit = commitsById[id]!;
      parents[id] = commit.parents ?? [];
      hashes[id] = commit.hash;
      lanes[id] = laneFor(commit.branch);
    }
    lanes[MERGE_ID] = 0;
    lanes[SQUASH_ID] = 0;

    const tags: Record<string, GraphTag[]> = {};
    const addTag = (id: string | undefined, name: string) => {
      if (!id) return;
      (tags[id] ??= []).push({ name, color: colorFor(name) });
    };

    const count = branchCommits.length;
    let order: string[];
    let summary: string;

    if (strategy === "merge" && firstBranchCommit) {
      order = [MERGE_ID, ...commits.map((commit) => commit.id)];
      addTag(MERGE_ID, base);
      addTag(firstBranchCommit.id, pullRequest.branch);
      summary = `A merge commit brings ${pluralize(count, "commit")} into ${base} and keeps both lines of history.`;
    } else if (strategy === "rebase" && firstBranchCommit) {
      order = [
        ...branchCommits.map((commit) => commit.id),
        ...otherCommits.map((commit) => commit.id),
      ];
      branchCommits.forEach((commit, index) => {
        lanes[commit.id] = 0;
        hashes[commit.id] = variantHash(commit.hash, 5 + index);
      });
      if (lastBranchCommit && baseHead) parents[lastBranchCommit.id] = [baseHead.id];
      addTag(firstBranchCommit.id, base);
      addTag(firstBranchCommit.id, pullRequest.branch);
      summary = `${pluralize(count, "commit")} replayed on top of ${base} with new hashes. History stays in one line.`;
    } else if (strategy === "squash" && firstBranchCommit) {
      order = [SQUASH_ID, ...otherCommits.map((commit) => commit.id)];
      addTag(SQUASH_ID, base);
      summary = `${pluralize(count, "commit")} squashed into one commit on ${base}.`;
    } else {
      order = commits.map((commit) => commit.id);
      addTag(baseHead?.id, base);
      if (firstBranchCommit) {
        addTag(firstBranchCommit.id, pullRequest.branch);
        const baseAncestors = ancestors(baseHead?.id);
        const branchAncestors = ancestors(firstBranchCommit.id);
        let behind = 0;
        baseAncestors.forEach((id) => {
          if (!branchAncestors.has(id)) behind += 1;
        });
        summary = `${pullRequest.branch} is ${pluralize(count, "commit")} ahead of ${base} and ${behind} behind.`;
      } else {
        summary = `${pluralize(commits.length, "commit")} on ${base}.`;
      }
    }

    const orderIndex = new Map(order.map((id, index) => [id, index]));
    const place: Record<string, GraphPlace> = {};
    for (const id of ids) {
      const index = orderIndex.get(id);
      place[id] =
        index === undefined
          ? { row: 0, lane: 0, vis: false }
          : { row: index, lane: lanes[id] ?? 0, vis: true };
    }

    const edges = new Set<string>();
    for (const id of order) {
      (parents[id] ?? []).forEach((parent, parentIndex) => {
        if (!orderIndex.has(parent)) return;
        const key = `${id}>${parent}`;
        edges.add(key);
        if (!edgeMap.has(key)) {
          edgeMap.set(key, {
            key,
            child: id,
            parent,
            merge: parentIndex > 0,
            color:
              parentIndex > 0
                ? (colorOf[parent] ?? colorFor(base))
                : (colorOf[id] ?? colorFor(base)),
          });
        }
      });
    }

    return { order, place, hash: hashes, tags, edges, summary };
  };

  const layouts: Record<Strategy, GraphLayout> = {
    open: buildLayout("open"),
    merge: buildLayout("merge"),
    rebase: buildLayout("rebase"),
    squash: buildLayout("squash"),
  };

  return {
    commits: commitsById,
    ids,
    branchCommitIds,
    lanes: Math.max(1, branches.length),
    colorOf,
    layouts,
    edges: [...edgeMap.values()],
    available: firstBranchCommit ? [...STRATEGIES] : ["open"],
    base,
    head: pullRequest.branch,
    initial: commits.map((commit) => commit.id),
  };
}
