"use client";

import { LocateFixed } from "lucide-react";
import type { KeyboardEvent, MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";

import { cn } from "../../lib/cn";
import { Waveform } from "../waveform/waveform";

export interface TranscriptWord {
  text: string;
  /** Seconds from the start of the audio. */
  start: number;
  end: number;
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
  /** Word timings inside the segment. With them the current word fills as it is spoken. */
  words?: readonly TranscriptWord[];
  /** Shown above the line when diarisation names who is talking. */
  speaker?: string;
}

export interface TranscriptProps {
  /** In order. The shape speech models return: Whisper, WhisperX, Deepgram, AssemblyAI. */
  segments: readonly TranscriptSegment[];
  /** The playback position, in seconds. */
  time: number;
  /** Clicking a line seeks to it, or to the clicked word when there are word timings. Without it the transcript is read-only. */
  onSeek?: (seconds: number) => void;
  /**
   * Keeps the current line in view as playback moves. Scrolling away pauses
   * it, and a "Back to" button brings it back.
   */
  follow?: boolean;
  /** Whether the audio is playing: the current line then shows live bars in place of its time. */
  playing?: boolean;
  className?: string;
}

/** The last item that has started by `time`, by binary search: this runs every frame. */
function indexAt(items: readonly { start: number }[], time: number) {
  let low = 0;
  let high = items.length - 1;
  let found = -1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (items[mid]!.start <= time) {
      found = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return found;
}

function timestamp(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/**
 * A transcript that follows the audio. A highlight slides from line to line,
 * the word being said fills with an underline as it is spoken, and the box
 * keeps the line in view — until the reader scrolls away, when a button
 * offers the way back. Every line is one button (Enter replays it, a click on
 * a word starts from that word) and the list is a single tab stop moved with
 * the arrow keys, so a long recording is not hundreds of them.
 */
export function Transcript({
  segments,
  time,
  onSeek,
  follow = true,
  playing = false,
  className,
}: TranscriptProps) {
  const list = useRef<HTMLOListElement>(null);
  const highlight = useRef<HTMLSpanElement>(null);
  const active = indexAt(segments, time);
  const [focused, setFocused] = useState<number | null>(null);
  const [detached, setDetached] = useState(false);
  const tabStop = focused ?? Math.max(0, active);
  const following = follow && !detached;

  // One highlight that travels between lines, rather than each line lighting
  // on its own: the eye follows the movement instead of hunting for the
  // change. Written straight to the element, so it costs no render; a resize
  // re-measures, because wrapping changes every line's height.
  useEffect(() => {
    const container = list.current;
    const element = highlight.current;
    if (!container || !element) return;
    const place = () => {
      const row = rowAt(container, active);
      element.style.opacity = row ? "1" : "0";
      if (!row) return;
      element.style.translate = `0 ${row.offsetTop}px`;
      element.style.height = `${row.offsetHeight}px`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(container);
    return () => observer.disconnect();
  }, [active]);

  // Scroll the list itself, not the page: `scrollIntoView` would also move
  // the window, yanking the reader away from whatever they were looking at.
  useEffect(() => {
    const container = list.current;
    const row = container ? rowAt(container, active) : null;
    if (!following || !container || !row) return;
    const top = row.offsetTop;
    if (
      top < container.scrollTop ||
      top + row.offsetHeight > container.scrollTop + container.clientHeight
    ) {
      container.scrollTo({ top: top - container.clientHeight / 3, behavior: "smooth" });
    }
  }, [active, following]);

  // Only a person scrolls with a wheel or a finger, so these tell a reader
  // looking back apart from the list's own smooth scrolling.
  useEffect(() => {
    const container = list.current;
    if (!follow || !container) return;
    const detach = () => setDetached(true);
    container.addEventListener("wheel", detach, { passive: true });
    container.addEventListener("touchmove", detach, { passive: true });
    return () => {
      container.removeEventListener("wheel", detach);
      container.removeEventListener("touchmove", detach);
    };
  }, [follow]);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const last = segments.length - 1;
    const target = {
      ArrowDown: Math.min(last, tabStop + 1),
      ArrowUp: Math.max(0, tabStop - 1),
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined || !list.current) return;
    event.preventDefault();
    if (follow) setDetached(true);
    rowAt(list.current, target)?.querySelector<HTMLElement>("button")?.focus();
  }

  function onClick(event: MouseEvent<HTMLButtonElement>, segment: TranscriptSegment) {
    // A click on a word starts from that word; anywhere else, from the line.
    const word = (event.target as HTMLElement).closest<HTMLElement>("[data-start]");
    setDetached(false);
    onSeek?.(word ? Number(word.dataset.start) : segment.start);
  }

  const showReturn = follow && detached && active >= 0;

  return (
    <div data-slot="transcript" className={cn("relative flex min-h-0 flex-col", className)}>
      <ol
        ref={list}
        aria-label="Transcript"
        className="relative isolate flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        {segments.map((segment, index) => {
          const current = index === active;
          const word = current && segment.words ? indexAt(segment.words, time) : -1;
          const spoken = current ? segment.words?.[word] : undefined;
          // How far through the current word playback is, for its underline.
          const fill = spoken
            ? Math.min(
                1,
                Math.max(0, (time - spoken.start) / Math.max(0.05, spoken.end - spoken.start)),
              )
            : 0;
          const body = (
            <>
              <span
                className={cn(
                  "flex h-5 w-10 shrink-0 items-center text-caption-1-medium tnum",
                  current ? "text-brand-strong" : "text-muted-foreground",
                )}
              >
                {current && playing ? (
                  <>
                    <Waveform
                      state="speaking"
                      bars={4}
                      aria-label=""
                      className="h-3.5 animate-enter text-brand-strong"
                    />
                    <span className="sr-only">{timestamp(segment.start)}</span>
                  </>
                ) : (
                  timestamp(segment.start)
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                {segment.speaker ? (
                  <span className="text-caption-1-semibold text-muted-foreground">
                    {segment.speaker}
                  </span>
                ) : null}
                <span className="text-body-regular text-foreground">
                  {segment.words?.length
                    ? segment.words.map((item, at) => (
                        <span key={at}>
                          <span
                            data-start={item.start}
                            className={cn(
                              "relative",
                              current &&
                                (at === word
                                  ? "text-brand-strong"
                                  : at > word && "text-muted-foreground"),
                            )}
                          >
                            {item.text}
                            {current && at === word ? (
                              <span
                                aria-hidden
                                className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-primary"
                                style={{ scale: `${fill} 1` }}
                              />
                            ) : null}
                          </span>{" "}
                        </span>
                      ))
                    : segment.text.trim()}
                </span>
              </span>
            </>
          );
          const row = "flex w-full gap-3 rounded-md px-2 py-1.5 text-left";
          return (
            <li
              key={index}
              aria-current={current ? "true" : undefined}
              // Lines arrive in a quick cascade; past the first dozen they are
              // below the fold, so the delay stops growing.
              className="animate-enter"
              style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
            >
              {onSeek ? (
                <button
                  type="button"
                  tabIndex={index === tabStop ? 0 : -1}
                  onClick={(event) => onClick(event, segment)}
                  onKeyDown={onKeyDown}
                  onFocus={() => setFocused(index)}
                  // Once focus leaves the list, the tab stop follows playback again.
                  onBlur={(event) => {
                    if (!list.current?.contains(event.relatedTarget)) setFocused(null);
                  }}
                  className={cn(
                    row,
                    "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    !current && "hover:bg-accent",
                    "[&_[data-start]:hover]:underline [&_[data-start]:hover]:decoration-border [&_[data-start]:hover]:underline-offset-4",
                  )}
                >
                  {body}
                </button>
              ) : (
                <div className={row}>{body}</div>
              )}
            </li>
          );
        })}
        <span
          ref={highlight}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 rounded-md bg-muted opacity-0 transition-[translate,height,opacity] duration-standard ease-standard"
        />
      </ol>

      {/* Kept mounted so it can leave as well as arrive. */}
      <button
        type="button"
        onClick={() => setDetached(false)}
        tabIndex={showReturn ? 0 : -1}
        aria-hidden={!showReturn}
        data-shown={showReturn}
        className={cn(
          "absolute bottom-3 left-1/2 inline-flex h-8 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-md floating px-2.5 text-body-2-medium whitespace-nowrap text-foreground outline-none hover:text-brand-strong focus-visible:ring-2 focus-visible:ring-ring",
          "origin-bottom transition-[opacity,scale,filter] duration-enter ease-entrance",
          "data-[shown=false]:pointer-events-none data-[shown=false]:scale-95 data-[shown=false]:opacity-0 data-[shown=false]:blur-[3px] data-[shown=false]:duration-fast data-[shown=false]:ease-exit",
        )}
      >
        <LocateFixed aria-hidden className="size-4" />
        Back to {active >= 0 ? timestamp(segments[active]!.start) : "now"}
      </button>
    </div>
  );
}

function rowAt(list: HTMLOListElement, index: number) {
  return list.querySelectorAll<HTMLElement>(":scope > li")[index] ?? null;
}
