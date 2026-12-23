import { duration } from "../../lib/motion";

export interface CommitAuthor {
  name: string;
  /** Optional image URL. Without one the row shows initials. */
  avatar?: string;
}

export interface Commit {
  id: string;
  hash: string;
  message: string;
  body?: string;
  branch: string;
  parents: string[];
  author: CommitAuthor;
  date: string;
  additions?: number;
  deletions?: number;
  files?: number;
}

export interface Branch {
  name: string;
  /** CSS colour for this branch's lane. Defaults to the chart ramp. */
  color?: string;
}

export interface PullRequest {
  number: number;
  title: string;
  branch: string;
}

export const STRATEGIES = ["open", "merge", "rebase", "squash"] as const;

export type Strategy = (typeof STRATEGIES)[number];

export const STRATEGY_LABELS: Record<Strategy, string> = {
  open: "Before",
  merge: "Merge",
  rebase: "Rebase",
  squash: "Squash",
};

/** The order autoplay walks: show the divergence, then resolve it three ways. */
export const AUTOPLAY_ORDER: Strategy[] = ["open", "rebase", "merge", "squash"];

export const MERGE_ID = "__merge";
export const SQUASH_ID = "__squash";

/**
 * Lane colours. The first lane is the base branch and follows `accent` (or the
 * first chart colour); the rest come from the chart ramp, which is what the
 * ramp is for — categorical series that stay apart in either theme.
 */
export const LANE_COLORS = [
  "var(--bg-base)",
  "var(--chart-2)",
  "var(--chart-4)",
  "var(--chart-3)",
] as const;

/**
 * Seconds. `intro` is the whole cascade of the first appearance, split across
 * the rows, so it has no house token of its own; the rest are the house steps.
 */
export const MOTION = {
  intro: 0.1,
  fast: duration.fast,
  standard: duration.standard,
  morph: duration.modal,
};

export const ROW_HEIGHT = 44;
export const LANE_STEP = 18;
export const NODE_X_START = 22;
export const ROW_Y_START = 6;
export const STAGE_BOTTOM_PADDING = 12;

// The sample authors carry no avatar URL on purpose: the initials fall back
// rather than pointing at an image the consumer's app does not have.
const AUTHORS = {
  chloe: { name: "Chloe Nguyen" },
  daniel: { name: "Daniel Kim" },
  sofia: { name: "Sofia Ramirez" },
  marcus: { name: "Marcus Johnson" },
} satisfies Record<string, CommitAuthor>;

export const SAMPLE_COMMITS: Commit[] = [
  {
    id: "f3",
    hash: "9f2c1ab",
    message: "Save cards",
    body: "Stores a customer id on the first purchase and offers saved cards on the next visit.",
    branch: "feat/checkout",
    parents: ["f2"],
    author: AUTHORS.chloe,
    date: "2 hours ago",
    additions: 184,
    deletions: 32,
    files: 6,
  },
  {
    id: "m4",
    hash: "4e81d07",
    message: "Update SDK",
    body: "Picks up the new payment element and drops a deprecated option.",
    branch: "main",
    parents: ["m3"],
    author: AUTHORS.daniel,
    date: "5 hours ago",
    additions: 12,
    deletions: 12,
    files: 2,
  },
  {
    id: "f2",
    hash: "c7a3e52",
    message: "Add Apple Pay button",
    body: "Shows the Apple Pay sheet when the browser supports it and falls back to the card form.",
    branch: "feat/checkout",
    parents: ["f1"],
    author: AUTHORS.chloe,
    date: "Yesterday",
    additions: 96,
    deletions: 8,
    files: 4,
  },
  {
    id: "m3",
    hash: "2d9b6f4",
    message: "Merge rounding fix",
    branch: "main",
    parents: ["m2", "x1"],
    author: AUTHORS.sofia,
    date: "Yesterday",
    additions: 18,
    deletions: 6,
    files: 3,
  },
  {
    id: "x1",
    hash: "a15e3c9",
    message: "Round tax per line item",
    body: "Totals now match the invoice when a cart mixes tax rates.",
    branch: "fix/rounding",
    parents: ["m2"],
    author: AUTHORS.sofia,
    date: "2 days ago",
    additions: 18,
    deletions: 6,
    files: 3,
  },
  {
    id: "f1",
    hash: "6b04d8e",
    message: "Split payment step",
    body: "Splits the single checkout page into address, payment, and review steps.",
    branch: "feat/checkout",
    parents: ["m2"],
    author: AUTHORS.chloe,
    date: "2 days ago",
    additions: 241,
    deletions: 117,
    files: 9,
  },
  {
    id: "m2",
    hash: "e3c72a0",
    message: "Add order summary",
    branch: "main",
    parents: ["m1"],
    author: AUTHORS.marcus,
    date: "3 days ago",
    additions: 132,
    deletions: 14,
    files: 5,
  },
  {
    id: "m1",
    hash: "0f5d9b3",
    message: "Ship checkout v1",
    branch: "main",
    parents: [],
    author: AUTHORS.marcus,
    date: "4 days ago",
    additions: 410,
    deletions: 0,
    files: 12,
  },
];

export const SAMPLE_BRANCHES: Branch[] = [
  { name: "main" },
  { name: "feat/checkout" },
  { name: "fix/rounding" },
];

export const SAMPLE_PULL_REQUEST: PullRequest = {
  number: 482,
  title: "Checkout redesign",
  branch: "feat/checkout",
};
