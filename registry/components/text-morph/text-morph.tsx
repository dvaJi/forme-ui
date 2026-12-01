"use client";

import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import type { AnimationPlaybackControls } from "motion/react";
import type { HTMLAttributes } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { cn } from "../../lib/cn";
import { duration, ease, spring } from "../../lib/motion";

export interface TextMorphProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Plain text: a short label. It stays on one line. */
  children: string;
  /** The element to render. */
  as?: "span" | "div" | "p" | "strong" | "h1" | "h2" | "h3";
}

/** Seconds between new letters, in reading order. */
const STAGGER = 0.03;
/** At most this many letters wait their turn, so a long word never trails. */
const STAGGER_CAP = 6;
/** Lets leaving letters start to clear before the first new one sharpens in. */
const HANDOFF = 0.05;

const blurred = "blur(3px)";

/**
 * Splits text the way a reader sees letters: an emoji, a flag or an accented
 * letter is one piece, not two or three code points flying apart.
 */
function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/**
 * Letters match by character and occurrence, so the second "i" of one label
 * pairs with the second "i" of the next. That pairing is the whole morph: a
 * paired letter glides, an unpaired one enters or leaves.
 */
function toGlyphs(text: string) {
  const seen = new Map<string, number>();
  return graphemes(text).map((char) => {
    const count = seen.get(char) ?? 0;
    seen.set(char, count + 1);
    return { char, key: `${char}-${count}` };
  });
}

const measure = (element: HTMLElement) => Number.parseFloat(getComputedStyle(element).width);

/**
 * Morphs one short label into the next in place.
 *
 * Letters both labels share glide to their new positions, new letters sharpen
 * in, removed ones blur away, and the width follows on a spring so the layout
 * around it glides instead of jumping. For status words that change a few
 * letters at a time: Publish, Publishing, Published; Follow, Following.
 *
 * Assistive technology reads the plain text; the animated letters are hidden
 * from it. Pass `aria-live="polite"` when the change itself should be
 * announced. Reduced motion swaps the label and the width on the frame.
 */
export function TextMorph({ children, as: Tag = "span", className, ...props }: TextMorphProps) {
  const reduce = useReducedMotion();
  const frame = useRef<HTMLSpanElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  // Null until the first measurement: that one is the resting size, not a
  // morph. Zero is a real width (an empty label) and must still animate away.
  const width = useRef<number | null>(null);
  const sizing = useRef<AnimationPlaybackControls | null>(null);

  // The previous label says which letters are new, so only those stagger, in
  // reading order, wherever they sit in the word.
  const [labels, setLabels] = useState({ current: children, previous: children });
  if (labels.current !== children) setLabels({ current: children, previous: labels.current });
  // Each letter's place in the stagger: 0 for one the previous label had, and
  // 0, 1, 2… in reading order for new ones.
  const glyphs = useMemo(() => {
    const kept = new Set(toGlyphs(labels.previous).map((glyph) => glyph.key));
    const placed: { char: string; key: string; order: number }[] = [];
    let entering = 0;
    for (const glyph of toGlyphs(children)) {
      const fresh = !kept.has(glyph.key);
      placed.push({ ...glyph, order: fresh ? entering : 0 });
      if (fresh) entering += 1;
    }
    return placed;
  }, [children, labels.previous]);

  // The frame holds an explicit width, so a new label never snaps it; the
  // spring then carries it to the new label's width. Width rather than a
  // transform, on purpose: the point is that the text around it moves, and
  // only a real width moves it.
  //
  // The target is read off the ghost, never the animated track. Leaving
  // letters are only lifted out of the track's flow when Motion can pop them,
  // and when every letter leaves at once they can still be in it here — the
  // frame then "animated" to the old width and stayed there.
  useLayoutEffect(() => {
    const frameElement = frame.current;
    const ghostElement = ghost.current;
    if (!frameElement || !ghostElement) return;
    const next = measure(ghostElement);
    if (!Number.isFinite(next)) return;
    sizing.current?.stop();
    if (width.current !== null && Math.abs(next - width.current) > 0.5 && !reduce) {
      sizing.current = animate(frameElement, { width: next }, spring.snappy);
    } else {
      frameElement.style.width = `${next}px`;
    }
    width.current = next;
  }, [children, reduce]);

  // A web font arriving or a responsive font size changes the width without a
  // new label. That is not a morph, so follow it on the frame.
  useEffect(() => {
    const frameElement = frame.current;
    const ghostElement = ghost.current;
    if (!frameElement || !ghostElement || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const next = measure(ghostElement);
      if (!Number.isFinite(next) || Math.abs(next - (width.current ?? 0)) < 0.5) return;
      sizing.current?.stop();
      frameElement.style.width = `${next}px`;
      width.current = next;
    });
    observer.observe(ghostElement);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => sizing.current?.stop(), []);

  return (
    <Tag data-slot="text-morph" className={cn(className)} {...props}>
      <span className="sr-only">{children}</span>
      {/* The frame carries the animated width. Its padding, cancelled by equal
          negative margins, gives the blur and descenders room without changing
          layout, and the mask's soft edge lives entirely in that room: new
          letters are revealed through it as the frame grows, and resting text
          is never dimmed. The mask is alpha, not colour, so `black` here is
          not a palette value. `text-start` keeps the track on the leading edge
          even in centred text; recentring inside the old width would make
          leaving letters jump. */}
      <span
        ref={frame}
        aria-hidden
        className={cn(
          "relative -my-[0.5em] -ms-[0.2em] -me-[0.5em] inline-block box-content py-[0.5em] ps-[0.2em] pe-[0.5em] text-start whitespace-nowrap",
          "[mask-image:linear-gradient(to_right,black_calc(100%-0.5em),transparent)]",
          "rtl:[mask-image:linear-gradient(to_left,black_calc(100%-0.5em),transparent)]",
        )}
      >
        {/* The ghost: the new label, laid out exactly as the resting letters are
            (one inline-block per letter, so kerning matches), invisible and out
            of flow. It is what the frame's width is measured from. */}
        <span
          ref={ghost}
          className="invisible absolute start-0 top-0 inline-block whitespace-nowrap"
        >
          {glyphs.map(({ char, key }) => (
            <span key={key} className="inline-block whitespace-pre">
              {char === " " ? " " : char}
            </span>
          ))}
        </span>
        <span className="relative inline-block whitespace-nowrap">
          <AnimatePresence mode="popLayout" initial={false}>
            {glyphs.map(({ char, key, order }) => {
              return (
                <motion.span
                  key={key}
                  layout="position"
                  className="inline-block origin-[50%_60%] whitespace-pre"
                  initial={
                    reduce ? false : { opacity: 0, scale: 0.9, y: "0.14em", filter: blurred }
                  }
                  animate={{ opacity: 1, scale: 1, y: "0em", filter: "blur(0px)" }}
                  exit={
                    reduce
                      ? { opacity: 0, transition: { duration: 0 } }
                      : {
                          opacity: 0,
                          scale: 0.92,
                          y: "-0.1em",
                          filter: blurred,
                          transition: { duration: duration.fast, ease: ease.exit },
                        }
                  }
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          layout: spring.snappy,
                          default: {
                            duration: duration.standard,
                            ease: ease.entrance,
                            delay: HANDOFF + Math.min(order, STAGGER_CAP) * STAGGER,
                          },
                        }
                  }
                >
                  {char === " " ? " " : char}
                </motion.span>
              );
            })}
          </AnimatePresence>
        </span>
      </span>
    </Tag>
  );
}

export default TextMorph;
