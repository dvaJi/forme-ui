"use client";

import { GitBranch } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";

import { cn } from "../../lib/cn";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { CommitCard, CommitRow, GraphSvg } from "./branch-graph-parts";
import {
  AUTOPLAY_ORDER,
  LANE_STEP,
  MOTION,
  ROW_HEIGHT,
  ROW_Y_START,
  SAMPLE_BRANCHES,
  SAMPLE_COMMITS,
  SAMPLE_PULL_REQUEST,
  STAGE_BOTTOM_PADDING,
  STRATEGIES,
  STRATEGY_LABELS,
  type Branch,
  type Commit,
  type PullRequest,
  type Strategy,
} from "./branch-graph-data";
import { clamp, easeEnter, easeInOutCubic, lerp, round2 } from "./branch-graph-math";
import { buildBranchGraphModel, type BranchGraphModel } from "./branch-graph-model";
import {
  advanceEdge,
  advanceNode,
  edgePath,
  nodeEnd,
  nodeX,
  nodeY,
  type GraphEdgeState,
  type GraphNodeState,
  type NodeKind,
} from "./branch-graph-motion";

export type { Branch, Commit, PullRequest, Strategy } from "./branch-graph-data";

export interface BranchGraphProps {
  /** Newest first. Default: the sample checkout history (8 commits, 3 branches). */
  commits?: readonly Commit[];
  /** Lanes in order; the first is the base branch. */
  branches?: readonly Branch[];
  /** The pull request whose branch is compared against the base. */
  pullRequest?: PullRequest;
  /** Controlled strategy. Takes precedence over `defaultStrategy`. */
  strategy?: Strategy;
  /** The strategy shown first when uncontrolled. Default "open". */
  defaultStrategy?: Strategy;
  /** Called when the reader (or autoplay) switches strategy. */
  onStrategyChange?: (strategy: Strategy) => void;
  /** Which previews to offer. Default: all four — before, merge, rebase, squash. */
  strategies?: readonly Strategy[];
  /** Heading text. Defaults to the pull request title; pass `""` to hide it. */
  title?: string;
  /** Cycle through the previews while idle. Default true. */
  autoplay?: boolean;
  /** Playback rate multiplier; 0 or less renders each layout instantly. Default 1. */
  speed?: number;
  /** Pause autoplay without turning it off. */
  paused?: boolean;
  /** CSS colour for the base branch lane. Default: the first chart colour. */
  accent?: string;
  /** Accessible name for the graph as a whole. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

type HeightState = { from: number; to: number; t0: number; dur: number; v: number };

interface EngineState {
  clock: number;
  nodes: Map<string, GraphNodeState>;
  edges: Map<string, GraphEdgeState>;
  height: HeightState;
  busyUntil: number;
  introduced: boolean;
  shown: Strategy | null;
  model: BranchGraphModel | null;
  visible: boolean;
  raf: number;
  last: number;
  hovering: boolean;
  touched: boolean;
  card: { y: number; open: boolean; h: number };
  active: string | null;
}

interface EngineParams {
  speed: number;
  reduced: boolean;
  paused: boolean;
  autoplay: boolean;
  controlled: boolean;
  strategy: Strategy;
  offered: Strategy[];
}

function setAttrCached(
  cache: WeakMap<Element, Record<string, string>>,
  element: Element,
  name: string,
  value: string,
  asAttribute: boolean,
) {
  let entry = cache.get(element);
  if (!entry) {
    entry = {};
    cache.set(element, entry);
  }
  if (entry[name] === value) return;
  entry[name] = value;
  if (asAttribute) element.setAttribute(name, value);
  else (element as HTMLElement | SVGElement).style.setProperty(name, value);
}

/**
 * A git history as an animated graph: one row per commit, a lane per branch,
 * and four previews of the same pull request.
 *
 * **The animation is a small engine, not a set of CSS transitions.** Each commit
 * is a state — where it is, where it is going, how it gets there — and a single
 * `requestAnimationFrame` loop advances every node, edge and row by writing
 * attributes and inline styles straight onto the DOM. That is the only way to
 * have a row fly from lane 1 to lane 0 while its edge redraws and its hash
 * flashes in the same frame without re-rendering React at 60fps. React owns the
 * elements; the engine owns what happens to them after they mount.
 *
 * **The four strategies are four layouts of one model**, so switching never
 * edits history — it interpolates from the old layout to the new one.
 *
 * **Nothing animates off screen or without being asked.** An IntersectionObserver
 * starts the engine when the graph scrolls into view, `visibilitychange` resumes
 * it when the tab returns, and reduced motion or `speed <= 0` makes every
 * transition an instant cut.
 */
export function BranchGraph({
  commits = SAMPLE_COMMITS,
  branches = SAMPLE_BRANCHES,
  pullRequest = SAMPLE_PULL_REQUEST,
  strategy,
  defaultStrategy = "open",
  onStrategyChange,
  strategies = STRATEGIES,
  title,
  autoplay = true,
  speed = 1,
  paused = false,
  accent,
  label,
  className,
  style,
}: BranchGraphProps) {
  const uniqueId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const reducedMotion = useReducedMotion() ?? false;

  const model = useMemo(
    () => buildBranchGraphModel(commits, branches, pullRequest),
    [commits, branches, pullRequest],
  );

  const availableStrategies = useMemo(
    () => strategies.filter((item) => model.available.includes(item)),
    [strategies, model],
  );

  const [internalStrategy, setInternalStrategy] = useState<Strategy>(defaultStrategy);
  const controlled = strategy !== undefined;
  const requestedStrategy = strategy ?? internalStrategy;
  const resolvedStrategy: Strategy = model.available.includes(requestedStrategy)
    ? requestedStrategy
    : "open";
  const layout = model.layouts[resolvedStrategy];

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [cardAbove, setCardAbove] = useState(false);
  const activeId = hoveredId && layout.place[hoveredId]?.vis ? hoveredId : null;

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardWrapRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const hashRefs = useRef(new Map<string, HTMLSpanElement>());
  const nodeRefs = useRef(new Map<string, SVGGElement>());
  const ringRefs = useRef(new Map<string, SVGCircleElement>());
  const edgeRefs = useRef(new Map<string, SVGPathElement>());
  const attrCacheRef = useRef(new WeakMap<Element, Record<string, string>>());

  const stateRef = useRef<EngineState>({
    clock: 0,
    nodes: new Map(),
    edges: new Map(),
    height: { from: 0, to: 0, t0: 0, dur: 0, v: 0 },
    busyUntil: 0,
    introduced: false,
    shown: null,
    model: null,
    visible: false,
    raf: 0,
    last: 0,
    hovering: false,
    touched: false,
    card: { y: 0, open: false, h: 0 },
    active: null,
  });
  const tickRef = useRef<(timestamp: number) => void>(() => {});
  const paramsRef = useRef<EngineParams>({
    speed,
    reduced: reducedMotion,
    paused,
    autoplay,
    controlled,
    strategy: resolvedStrategy,
    offered: availableStrategies,
  });

  useLayoutEffect(() => {
    paramsRef.current = {
      speed,
      reduced: reducedMotion,
      paused,
      autoplay,
      controlled,
      strategy: resolvedStrategy,
      offered: availableStrategies,
    };
  });

  const setAttr = useCallback(
    (element: Element, name: string, value: string, asAttribute = true) => {
      setAttrCached(attrCacheRef.current, element, name, value, asAttribute);
    },
    [],
  );

  const resetState = useCallback((nextModel: BranchGraphModel) => {
    const state = stateRef.current;
    if (state.model === nextModel) return;
    state.model = nextModel;
    state.nodes.clear();
    state.edges.clear();

    const openLayout = nextModel.layouts.open;
    for (const id of nextModel.ids) {
      const place = openLayout.place[id];
      if (!place) continue;
      state.nodes.set(id, {
        fx: place.lane,
        fy: place.row,
        fa: 0,
        fs: 0.35,
        tx: place.lane,
        ty: place.row,
        ta: 0,
        t0: 0,
        dur: 0,
        kind: "shift",
        land: 0,
        pulseAt: -9,
        hashAt: 0,
        hash: openLayout.hash[id] ?? "",
        shown: "",
        hv: 0,
        x: place.lane,
        y: place.row,
        a: 0,
        s: 0.35,
        lift: 0,
        ra: 0,
      });
    }

    for (const edge of nextModel.edges) {
      state.edges.set(edge.key, { fp: 0, tp: 0, t0: 0, dur: 0, linear: false, p: 0 });
    }

    state.height = {
      from: openLayout.order.length,
      to: openLayout.order.length,
      t0: 0,
      dur: 0,
      v: openLayout.order.length,
    };
    state.introduced = false;
    state.shown = null;
  }, []);

  const transitionTo = useCallback(
    (nextModel: BranchGraphModel, nextStrategy: Strategy, instant: boolean) => {
      const state = stateRef.current;
      const now = state.clock;
      const nextLayout = nextModel.layouts[nextStrategy];
      const previousStrategy = state.shown;
      const firstTransition = !state.introduced;

      for (const node of state.nodes.values()) advanceNode(node, now);
      for (const edge of state.edges.values()) advanceEdge(edge, now);

      if (instant) {
        for (const id of nextModel.ids) {
          const node = state.nodes.get(id);
          const place = nextLayout.place[id];
          if (!node || !place) continue;
          Object.assign(node, {
            fx: place.lane,
            fy: place.row,
            fa: place.vis ? 1 : 0,
            fs: 1,
            tx: place.lane,
            ty: place.row,
            ta: place.vis ? 1 : 0,
            t0: now,
            dur: 0,
            kind: "shift",
            land: now,
            pulseAt: -9,
            hashAt: now,
            hash: nextLayout.hash[id] ?? node.hash,
          });
        }
        for (const [key, edge] of state.edges) {
          const visible = nextLayout.edges.has(key) ? 1 : 0;
          Object.assign(edge, { fp: visible, tp: visible, t0: now, dur: 0 });
        }
        state.height = {
          from: nextLayout.order.length,
          to: nextLayout.order.length,
          t0: now,
          dur: 0,
          v: nextLayout.order.length,
        };
        state.busyUntil = now;
        state.introduced = true;
      } else if (firstTransition || previousStrategy === null) {
        // First appearance: rows arrive from the bottom of their own slot in a
        // quick cascade, bottom row first, and each edge draws in behind its
        // parent's arrival.
        const count = nextLayout.order.length;
        const step = MOTION.intro / Math.max(1, count);
        const startForRow = (row: number) => now + (count - 1 - row) * step;

        for (const id of nextModel.ids) {
          const node = state.nodes.get(id);
          const place = nextLayout.place[id];
          if (!node || !place) continue;
          Object.assign(node, {
            fx: place.lane,
            fy: place.row,
            fa: 0,
            fs: 0.35,
            tx: place.lane,
            ty: place.row,
            ta: place.vis ? 1 : 0,
            t0: startForRow(place.row),
            dur: MOTION.standard,
            kind: "appear",
            land: startForRow(place.row),
            pulseAt: -9,
            hashAt: now,
            hash: nextLayout.hash[id] ?? node.hash,
          });
        }

        for (const edge of nextModel.edges) {
          const entry = state.edges.get(edge.key);
          if (!entry) continue;
          if (!nextLayout.edges.has(edge.key)) {
            Object.assign(entry, { fp: 0, tp: 0, t0: now, dur: 0 });
            continue;
          }
          const parentRow = nextLayout.place[edge.parent]?.row ?? 0;
          const childRow = nextLayout.place[edge.child]?.row ?? 0;
          Object.assign(entry, {
            fp: 0,
            tp: 1,
            t0: startForRow(parentRow) + 0.04,
            dur: Math.max(0.05, (parentRow - childRow) * step),
            linear: true,
          });
        }

        state.height = { from: count, to: count, t0: now, dur: 0, v: count };
        state.busyUntil = now + count * step + MOTION.standard;
        state.introduced = true;
      } else {
        const previousLayout = nextModel.layouts[previousStrategy];
        const kinds = new Map<string, NodeKind>();

        for (const id of nextModel.ids) {
          const from = previousLayout.place[id];
          const to = nextLayout.place[id];
          if (!from || !to) continue;
          if (from.vis && to.vis && from.lane !== to.lane) {
            kinds.set(id, "flight");
          } else if (
            from.vis &&
            !to.vis &&
            nextModel.branchCommitIds.has(id) &&
            nextStrategy === "squash"
          ) {
            kinds.set(id, "absorb");
          } else if (
            !from.vis &&
            to.vis &&
            nextModel.branchCommitIds.has(id) &&
            previousStrategy === "squash"
          ) {
            kinds.set(id, "emit");
          }
        }

        for (const id of nextModel.ids) {
          const node = state.nodes.get(id);
          const from = previousLayout.place[id];
          const to = nextLayout.place[id];
          if (!node || !from || !to) continue;
          const base = {
            fx: node.x,
            fy: node.y,
            fa: node.a,
            fs: node.s,
            tx: to.lane,
            ty: to.row,
            ta: to.vis ? 1 : 0,
            hash: nextLayout.hash[id] ?? node.hash,
          };
          const kind = kinds.get(id);

          if (kind) {
            Object.assign(node, base, {
              t0: now,
              dur: MOTION.morph,
              kind,
              land: now + 0.86 * MOTION.morph,
              pulseAt: kind === "absorb" ? -9 : now + 0.86 * MOTION.morph,
              hashAt: now + 0.8 * MOTION.morph,
            });
            if (kind === "emit") node.fa = 0;
          } else if (!from.vis && to.vis) {
            Object.assign(node, base, {
              fx: to.lane,
              fy: to.row,
              fa: 0,
              fs: 0.35,
              t0: now,
              dur: MOTION.standard,
              kind: "appear",
              land: now + 0.22,
              pulseAt: now + 0.2,
              hashAt: now,
            });
          } else if (from.vis && !to.vis) {
            Object.assign(node, base, {
              tx: node.x,
              ty: node.y,
              t0: now,
              dur: 0.24,
              kind: "fade",
              land: now,
              pulseAt: -9,
              hashAt: now,
            });
          } else if (from.vis || to.vis) {
            const duration = Math.min(
              MOTION.morph,
              MOTION.standard + 0.02 * Math.abs(to.row - node.y),
            );
            Object.assign(node, base, {
              t0: now,
              dur: duration,
              kind: "shift",
              land: now + 0.6 * duration,
              hashAt: now,
            });
          } else {
            Object.assign(node, base, {
              fx: to.lane,
              fy: to.row,
              fa: 0,
              t0: now,
              dur: 0,
              kind: "shift",
              land: now,
              pulseAt: -9,
              hashAt: now,
            });
          }
        }

        let maxEnd = now;
        for (const edge of nextModel.edges) {
          const entry = state.edges.get(edge.key);
          if (!entry) continue;
          const wasVisible = previousLayout.edges.has(edge.key);

          if (nextLayout.edges.has(edge.key)) {
            if (wasVisible && entry.p > 0.999) {
              Object.assign(entry, { fp: 1, tp: 1, t0: now, dur: 0, linear: false });
              continue;
            }
            Object.assign(entry, {
              fp: entry.p,
              tp: 1,
              t0: now,
              dur: MOTION.morph,
              linear: false,
            });
            maxEnd = Math.max(maxEnd, now + MOTION.morph);
          } else {
            Object.assign(entry, { fp: entry.p, tp: 0, t0: now, dur: 0.22, linear: false });
          }
        }

        for (const node of state.nodes.values()) {
          maxEnd = Math.max(maxEnd, nodeEnd(node), node.pulseAt + MOTION.fast);
        }

        state.height = {
          from: state.height.v,
          to: nextLayout.order.length,
          t0: now,
          dur: MOTION.morph,
          v: state.height.v,
        };
        state.busyUntil = Math.max(maxEnd, state.height.t0 + MOTION.morph);
      }

      state.shown = nextStrategy;
    },
    [],
  );

  useLayoutEffect(() => {
    tickRef.current = (timestamp: number) => {
      const state = stateRef.current;
      state.raf = 0;
      const currentModel = state.model;
      if (!currentModel || !state.visible || document.hidden) return;

      const params = paramsRef.current;
      const delta = Math.min(0.05, state.last ? (timestamp - state.last) / 1000 : 0);
      state.last = timestamp;
      state.clock += delta * Math.max(0, params.speed);
      const now = state.clock;

      const height = state.height;
      const heightProgress = height.dur <= 0 ? 1 : clamp((now - height.t0) / height.dur);
      height.v = lerp(height.from, height.to, easeInOutCubic(heightProgress));
      const stage = stageRef.current;
      if (stage) {
        setAttr(
          stage,
          "height",
          `${round2(ROW_HEIGHT * height.v + STAGE_BOTTOM_PADDING)}px`,
          false,
        );
      }

      let needsFrame = now < state.busyUntil;

      for (const [id, node] of state.nodes) {
        advanceNode(node, now);
        const isActive = state.active === id ? 1 : 0;
        const gain = 1 - Math.exp(-(20 * delta));
        node.hv += (isActive - node.hv) * gain;
        if (Math.abs(isActive - node.hv) < 0.002) node.hv = isActive;
        else needsFrame = true;

        const x = nodeX(node.x);
        const y = nodeY(node.y);

        const nodeElement = nodeRefs.current.get(id);
        if (nodeElement) {
          const scale = node.s * (1 + 0.16 * node.lift);
          setAttr(
            nodeElement,
            "transform",
            `translate(${round2(x)} ${round2(y)}) scale(${round2(scale)})`,
          );
          setAttr(nodeElement, "opacity", `${round2(node.a)}`);
        }

        const ring = ringRefs.current.get(id);
        if (ring) {
          const pulse = (now - node.pulseAt) / MOTION.fast;
          const pulsing = pulse >= 0 && pulse < 1;
          const ease = pulsing ? easeEnter(pulse) : 0;
          setAttr(ring, "cx", `${round2(x)}`);
          setAttr(ring, "cy", `${round2(y)}`);
          setAttr(ring, "r", `${round2(5 + 10 * ease)}`);
          setAttr(ring, "opacity", pulsing ? `${round2(0.5 * (1 - pulse))}` : "0");
        }

        const row = rowRefs.current.get(id);
        if (row) {
          setAttr(
            row,
            "transform",
            `translate3d(0, ${round2(ROW_HEIGHT * node.y)}px, 0) scale(${(1 + 0.008 * node.lift).toFixed(4)})`,
            false,
          );
          setAttr(row, "opacity", `${round2(node.ra)}`, false);
          setAttr(row, "--lift", `${round2(node.lift)}`, false);
          setAttr(row, "visibility", node.ra < 0.01 ? "hidden" : "visible", false);
          setAttr(row, "z-index", node.lift > 0.01 ? "3" : "1", false);
        }

        const hashElement = hashRefs.current.get(id);
        const hash = now >= node.hashAt ? node.hash : node.shown || node.hash;
        if (hashElement && hash !== node.shown) {
          const hadShown = node.shown !== "";
          node.shown = hash;
          hashElement.textContent = hash;
          if (hadShown) {
            // Re-adding the attribute after a reflow restarts the flash when
            // two rewrites land back to back.
            hashElement.removeAttribute("data-flash");
            void hashElement.offsetWidth;
            hashElement.setAttribute("data-flash", "");
          }
        }
      }

      for (const edge of currentModel.edges) {
        const edgeState = state.edges.get(edge.key);
        if (!edgeState) continue;
        const progress = advanceEdge(edgeState, now);
        const path = edgeRefs.current.get(edge.key);
        if (!path) continue;
        if (progress <= 0.001) {
          setAttr(path, "opacity", "0");
          continue;
        }
        const child = state.nodes.get(edge.child);
        const parent = state.nodes.get(edge.parent);
        if (!child || !parent) continue;
        setAttr(
          path,
          "d",
          edgePath(nodeX(parent.x), nodeY(parent.y), nodeX(child.x), nodeY(child.y), edge.merge),
        );
        setAttr(path, "opacity", "1");
        setAttr(path, "stroke-dasharray", progress >= 0.999 ? "none" : `${round2(progress)} 2`);
      }

      const cardWrap = cardWrapRef.current;
      if (cardWrap && state.active) {
        const node = state.nodes.get(state.active);
        if (node) {
          const total = ROW_HEIGHT * height.v + STAGE_BOTTOM_PADDING;
          const below = ROW_Y_START + (node.y + 1) * ROW_HEIGHT + 4;
          const above = ROW_Y_START + ROW_HEIGHT * node.y - state.card.h - 4;
          const y = below + state.card.h > total + 24 && above > -24 ? above : below;
          if (!state.card.open) {
            state.card.y = y;
            state.card.open = true;
          }
          const gain = 1 - Math.exp(-(22 * delta));
          state.card.y += (y - state.card.y) * gain;
          if (Math.abs(y - state.card.y) < 0.3) state.card.y = y;
          else needsFrame = true;
          setAttr(cardWrap, "transform", `translate3d(0, ${round2(state.card.y)}px, 0)`, false);
        }
      } else {
        state.card.open = false;
      }

      if (
        params.autoplay &&
        !params.controlled &&
        !params.paused &&
        !params.reduced &&
        params.speed > 0 &&
        !state.touched &&
        !state.hovering &&
        state.introduced &&
        params.offered.length > 1
      ) {
        needsFrame = true;
        if (now > state.busyUntil + 2.6) {
          const cycle = AUTOPLAY_ORDER.filter((item) => params.offered.includes(item));
          const next = cycle[(cycle.indexOf(params.strategy) + 1) % cycle.length];
          state.busyUntil = now + 99;
          if (next) setInternalStrategy(next);
        }
      }

      if (needsFrame) state.raf = requestAnimationFrame(tickRef.current);
    };
  }, [setAttr]);

  const startLoop = useCallback(() => {
    const state = stateRef.current;
    if (state.raf || !state.visible || document.hidden) return;
    state.last = 0;
    state.raf = requestAnimationFrame(tickRef.current);
  }, []);

  useLayoutEffect(() => {
    const state = stateRef.current;
    resetState(model);
    if (state.shown === resolvedStrategy && state.introduced) return;

    const instant = reducedMotion || speed <= 0;
    if (state.introduced || instant) {
      transitionTo(model, resolvedStrategy, instant);
    } else {
      if (!state.visible) return;
      transitionTo(model, resolvedStrategy, false);
    }

    startLoop();
    if (instant) {
      state.last = 0;
      const wasVisible = state.visible;
      state.visible = true;
      tickRef.current(performance.now());
      state.visible = wasVisible;
      if (state.raf && !wasVisible) {
        cancelAnimationFrame(state.raf);
        state.raf = 0;
      }
    }
  }, [model, resolvedStrategy, reducedMotion, speed, transitionTo, resetState, startLoop]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const state = stateRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        state.visible = entries.some((entry) => entry.isIntersecting);
        if (!state.visible) return;

        if (!state.introduced && state.model) {
          const instant = paramsRef.current.reduced || paramsRef.current.speed <= 0;
          transitionTo(state.model, paramsRef.current.strategy, instant);
        }
        startLoop();
      },
      { threshold: 0.15 },
    );
    observer.observe(root);

    const onVisibilityChange = () => {
      if (!document.hidden) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
    };
  }, [startLoop, transitionTo]);

  // Wake the loop when any playback control changes: unpausing, turning
  // autoplay back on or changing speed must not wait for the next pointer event.
  // The values are read from `paramsRef` inside the tick.
  useEffect(() => {
    startLoop();
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- playback controls only wake the loop; they are read from `paramsRef` inside the tick
  }, [paused, autoplay, speed, startLoop]);

  const selectStrategy = useCallback(
    (next: Strategy, announce = true) => {
      if (announce) stateRef.current.touched = true;
      if (!controlled) setInternalStrategy(next);
      onStrategyChange?.(next);
      if (announce) setAnnouncement(model.layouts[next].summary);
    },
    [controlled, onStrategyChange, model],
  );

  useEffect(() => {
    if (!activeId) return;
    // On touch there is no pointer leave, so a tap elsewhere on the page is the
    // only thing that dismisses the card.
    const onPointerDown = (event: PointerEvent) => {
      if (
        event.pointerType !== "mouse" &&
        !(event.target instanceof Node && stageRef.current?.contains(event.target))
      ) {
        setHoveredId(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [activeId]);

  useLayoutEffect(() => {
    const state = stateRef.current;
    state.active = activeId;
    const card = cardWrapRef.current;
    if (card && activeId) {
      state.card.h = card.offsetHeight;
      const node = state.nodes.get(activeId);
      const total = ROW_HEIGHT * state.height.v + STAGE_BOTTOM_PADDING;
      if (node) {
        setCardAbove(ROW_Y_START + (node.y + 1) * ROW_HEIGHT + 4 + state.card.h > total + 24);
      }
    }
    startLoop();
  }, [activeId, startLoop]);

  const titleText = title ?? pullRequest.title;
  const gutter = ROW_HEIGHT + (model.lanes - 1) * LANE_STEP;
  const activeCommit = activeId ? (model.commits[activeId] ?? null) : null;

  const [cardState, setCardState] = useState<{ id: string | null; session: number; open: boolean }>(
    {
      id: null,
      session: 0,
      open: false,
    },
  );

  // Derived during render rather than in an effect, so the card never paints a
  // frame with the previous commit's content.
  if (activeId && (cardState.id !== activeId || !cardState.open)) {
    setCardState({
      id: activeId,
      session: cardState.open ? cardState.session : cardState.session + 1,
      open: true,
    });
  } else if (!activeId && cardState.open) {
    setCardState({ ...cardState, open: false });
  }

  const cardCommit = activeCommit ?? (cardState.id ? (model.commits[cardState.id] ?? null) : null);
  const activeBranch = activeCommit?.branch;
  const rowOrder = [...layout.order, ...model.ids.filter((id) => !layout.place[id]?.vis)];
  const domIdFor = (id: string) => `${uniqueId}-c-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const sectionStyle = {
    ...style,
    "--bg-gutter": `${gutter}px`,
    "--bg-base": accent ?? "var(--chart-1)",
  } as CSSProperties;

  return (
    <section
      ref={rootRef}
      data-slot="branch-graph"
      className={cn(
        "@container grid w-full min-w-0 gap-2 rounded-xl border border-border bg-card p-2 text-body-2-regular text-foreground lit edge",
        className,
      )}
      style={sectionStyle}
      aria-label={label ?? `${titleText}, commit graph of ${model.head} and ${model.base}`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") stateRef.current.hovering = true;
      }}
      onPointerLeave={() => {
        stateRef.current.hovering = false;
        startLoop();
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-1 pr-1 pl-4 @max-2xl:pl-3">
        {titleText ? (
          <div className="flex min-w-0 items-center gap-2">
            <GitBranch aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 truncate text-body-medium">{titleText}</span>
            <span className="shrink-0 text-body-2-regular text-muted-foreground tabular-nums">
              #{pullRequest.number}
            </span>
          </div>
        ) : null}

        {availableStrategies.length > 1 ? (
          <SegmentedControl
            options={availableStrategies.map((value) => ({ value, label: STRATEGY_LABELS[value] }))}
            value={resolvedStrategy}
            onValueChange={(next) => {
              if (next !== resolvedStrategy) selectStrategy(next as Strategy);
            }}
            label="Merge strategy preview"
            className="shrink-0 @max-2xl:basis-full @max-2xl:[&>button]:flex-1 @max-2xl:[&>button]:min-w-0 @max-2xl:[&>button]:px-2"
          />
        ) : null}
      </div>

      <div
        ref={stageRef}
        data-slot="branch-graph-stage"
        className="relative min-w-0 rounded-lg border border-border bg-background select-none [contain:layout]"
        style={{ height: ROW_HEIGHT * model.initial.length + STAGE_BOTTOM_PADDING }}
        onPointerLeave={(event) => {
          if (
            event.pointerType === "mouse" &&
            document.activeElement !== event.currentTarget.querySelector("[role=listbox]")
          ) {
            setHoveredId(null);
          }
        }}
      >
        <div
          className="absolute inset-0 rounded-[inherit]"
          role="listbox"
          tabIndex={0}
          aria-label={`Commits, newest first. ${layout.summary}`}
          aria-activedescendant={activeId ? domIdFor(activeId) : undefined}
          onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
            const order = layout.order;
            const current = activeId ? order.indexOf(activeId) : -1;
            let next = -2;

            if (event.key === "ArrowDown") {
              next = Math.min(order.length - 1, current + 1);
            } else if (event.key === "ArrowUp") {
              next = current < 0 ? 0 : Math.max(0, current - 1);
            } else if (event.key === "Home") {
              next = 0;
            } else if (event.key === "End") {
              next = order.length - 1;
            } else if (event.key === "Escape" && activeId) {
              event.preventDefault();
              setHoveredId(null);
              return;
            }

            if (next !== -2) {
              event.preventDefault();
              stateRef.current.touched = true;
              setHoveredId(order[next] ?? null);
            }
          }}
          onFocus={() => {
            if (!activeId && layout.order.length) {
              setHoveredId(layout.order[0] ?? null);
            }
          }}
          onBlur={() => setHoveredId(null)}
        >
          {rowOrder.map((id) => {
            const commit = model.commits[id];
            if (!commit) return null;
            const visible = layout.place[id]?.vis ?? false;
            return (
              <CommitRow
                key={id}
                id={id}
                commit={commit}
                openRow={model.layouts.open.place[id]?.row ?? 0}
                visible={visible}
                active={activeId === id}
                dimmed={Boolean(activeBranch) && commit.branch !== activeBranch}
                tags={layout.tags[id] ?? []}
                hash={layout.hash[id] ?? ""}
                rowDomId={visible ? domIdFor(id) : undefined}
                rowRef={(element) => {
                  if (element) rowRefs.current.set(id, element);
                  else rowRefs.current.delete(id);
                }}
                hashRef={(element) => {
                  if (element) hashRefs.current.set(id, element);
                  else hashRefs.current.delete(id);
                }}
                onHover={setHoveredId}
                onPointerDown={(event: ReactPointerEvent<HTMLDivElement>) => {
                  stateRef.current.touched = true;
                  if (event.pointerType !== "mouse") {
                    setHoveredId((current) => (current === id ? null : id));
                  }
                }}
              />
            );
          })}
        </div>

        <GraphSvg
          model={model}
          width={gutter}
          edgeRefs={edgeRefs}
          ringRefs={ringRefs}
          nodeRefs={nodeRefs}
          activeBranch={activeBranch}
        />

        <CommitCard
          cardWrapRef={cardWrapRef}
          open={Boolean(activeCommit)}
          above={cardAbove}
          commit={cardCommit}
          hash={cardCommit ? (layout.hash[cardCommit.id] ?? "") : ""}
          session={cardState.session}
        />
      </div>

      <div className="flex min-h-8 items-center px-4 pb-1 @max-lg:px-3">
        <span className="text-body-2-regular text-muted-foreground">{layout.summary}</span>
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </section>
  );
}
