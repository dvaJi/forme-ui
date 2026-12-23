import {
  clamp,
  easeEnter,
  easeInOutCubic,
  easeOut,
  lerp,
  round2,
  smootherstep,
  smoothstep,
} from "./branch-graph-math";
import { LANE_STEP, NODE_X_START, ROW_HEIGHT, ROW_Y_START } from "./branch-graph-data";

/** How a node arrives at its new place: slide, fade in/out, fly to another lane, be folded into a squash or unfolded out of one. */
export type NodeKind = "shift" | "appear" | "flight" | "absorb" | "emit" | "fade";

export interface GraphNodeState {
  /** From: where the node is now (x, y, alpha, scale). */
  fx: number;
  fy: number;
  fa: number;
  fs: number;
  /** To: where it is headed, and when. */
  tx: number;
  ty: number;
  ta: number;
  t0: number;
  dur: number;
  kind: NodeKind;
  land: number;
  pulseAt: number;
  hashAt: number;
  hash: string;
  shown: string;
  /** Hover weight, eased toward 1 while this node is the active one. */
  hv: number;
  /** Interpolated, written every frame. */
  x: number;
  y: number;
  a: number;
  s: number;
  lift: number;
  ra: number;
}

export interface GraphEdgeState {
  fp: number;
  tp: number;
  t0: number;
  dur: number;
  linear: boolean;
  p: number;
}

export const nodeX = (lane: number) => NODE_X_START + LANE_STEP * lane;
export const nodeY = (row: number) => ROW_Y_START + (row + 0.5) * ROW_HEIGHT;
export const nodeEnd = (node: GraphNodeState) => node.t0 + node.dur;

/**
 * Advances one node to `time`. Position, scale, opacity and the row's own lift
 * are all functions of the same progress, which is what lets a lane change read
 * as one movement rather than three.
 */
export function advanceNode(node: GraphNodeState, time: number) {
  const t = node.dur <= 0 ? 1 : clamp((time - node.t0) / node.dur);
  let x: number;
  let y: number;
  let alpha: number;
  let scale = 1;
  let lift = 0;
  let animatedAlpha = -1;

  if (node.kind === "flight" || node.kind === "absorb" || node.kind === "emit") {
    // Lift first, travel in the middle, land last: the row leaves the stack,
    // moves, and settles back into it.
    lift = smoothstep(0, 0.12, t) * (1 - smoothstep(0.88, 1, t));
    const travel = clamp((t - 0.1) / 0.8);
    y = lerp(node.fy, node.ty, smootherstep(travel));
    x = lerp(node.fx, node.tx, smootherstep(clamp((travel - 0.12) / 0.76)));

    if (node.kind === "absorb") {
      alpha = node.fa * (1 - smoothstep(0.7, 0.95, t));
      scale = 1 - 0.45 * smoothstep(0.7, 0.95, t);
      animatedAlpha = node.fa * (1 - smoothstep(0.3, 0.62, t));
    } else if (node.kind === "emit") {
      alpha = node.ta * smoothstep(0.02, 0.22, t);
      scale = 0.55 + 0.45 * smoothstep(0.02, 0.3, t);
      animatedAlpha = node.ta * smoothstep(0.35, 0.7, t);
    } else {
      alpha = lerp(node.fa, node.ta, smoothstep(0, 0.3, t));
    }
  } else if (node.kind === "appear") {
    const progress = easeEnter(t);
    x = lerp(node.fx, node.tx, progress);
    y = lerp(node.fy, node.ty, progress);
    alpha = lerp(node.fa, node.ta, smoothstep(0.38, 1, t));
    scale = lerp(node.fs, 1, progress);
  } else if (node.kind === "fade") {
    const progress = smoothstep(0, 0.35, t);
    x = node.fx;
    y = node.fy;
    alpha = lerp(node.fa, node.ta, progress);
    scale = lerp(node.fs, 0.6, progress);
  } else {
    const progress = easeOut(t);
    x = lerp(node.fx, node.tx, progress);
    y = lerp(node.fy, node.ty, progress);
    alpha = lerp(node.fa, node.ta, progress);
    scale = lerp(node.fs, 1, progress);
  }

  node.x = x;
  node.y = y;
  node.a = alpha;
  node.s = scale;
  node.lift = lift;

  // A node crossing lanes passes behind its neighbours for the crossing: its row
  // fades out at the start of the vertical move and back in at the end, so the
  // two rows never look like they are stacked on top of one another.
  const verticalFade =
    Math.abs(node.fy - node.ty) > 0.5 ? 1 - smoothstep(0, 0.26, t) + smoothstep(0.74, 1, t) : 1;
  node.ra = (animatedAlpha < 0 ? alpha : animatedAlpha) * verticalFade;
}

export function advanceEdge(edge: GraphEdgeState, time: number) {
  const t = edge.dur <= 0 ? 1 : clamp((time - edge.t0) / edge.dur);
  edge.p = lerp(edge.fp, edge.tp, edge.linear ? t : easeInOutCubic(t));
  return edge.p;
}

/**
 * The path from a parent commit down to a child. A vertical connector with a
 * curved shoulder at each end, rather than a diagonal: diagonal edges through a
 * 18px lane gap read as a mesh, not as history.
 *
 * `merge` draws the shoulder under the child instead — a merge edge comes from
 * another lane and lands on the child's node.
 */
export function edgePath(
  parentX: number,
  parentY: number,
  childX: number,
  childY: number,
  merge: boolean,
) {
  const span = parentY - childY;
  const bend = Math.max(
    0,
    Math.min(ROW_HEIGHT * (0.56 + 0.26 * clamp(Math.abs(childY - parentY) / 18 - 1)), span),
  );
  const curve = 0.56 * bend;

  return merge
    ? `M${round2(parentX)} ${round2(parentY)}L${round2(parentX)} ${round2(childY + bend)}C${round2(parentX)} ${round2(childY + bend - curve)} ${round2(childX)} ${round2(childY + curve)} ${round2(childX)} ${round2(childY)}`
    : `M${round2(parentX)} ${round2(parentY)}C${round2(parentX)} ${round2(parentY - curve)} ${round2(childX)} ${round2(parentY - bend + curve)} ${round2(childX)} ${round2(parentY - bend)}L${round2(childX)} ${round2(childY)}`;
}
