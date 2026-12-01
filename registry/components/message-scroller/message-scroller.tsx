"use client";

import { Toolbar } from "@base-ui/react/toolbar";
import { ArrowDown } from "lucide-react";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../tooltip/tooltip";

export interface MessageScrollerProps extends ComponentProps<"div"> {
  /** Names the transcript for screen readers. */
  label?: string;
  /** Keep new output in view while the reader is at the end. On by default. */
  follow?: boolean;
  /** How close to the end, in pixels, still counts as being at it. */
  threshold?: number;
  /** A column of ticks beside the transcript, one per message, to jump between them. */
  rail?: boolean;
  /** True while a reply streams, so screen readers wait for it to settle before reading it. */
  busy?: boolean;
  /** Called when the reader leaves the live end, and when they return to it. */
  onFollowChange?: (following: boolean) => void;
  contentClassName?: string;
}

interface Mark {
  from: string;
  text: string;
}

// ChatMessage, or a row assembled from Message's parts.
const MESSAGE = '[data-slot="chat-message"], [data-slot="message"]';
const CONTENT = '[data-slot="chat-message-content"], [data-slot="message-bubble"]';

function textOf(message: HTMLElement) {
  const surface = message.querySelector<HTMLElement>(CONTENT) ?? message;
  const text = (surface.textContent ?? "").replace(/\s+/g, " ").trim();
  return text.length > 140 ? `${text.slice(0, 140).trimEnd()}…` : text;
}

function behaviour(): ScrollBehavior {
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/**
 * The scrolling transcript of a conversation. It keeps a streaming reply in
 * view, lets go the moment the reader scrolls up to read something older, and
 * offers a way back.
 *
 * - **Following is decided by direction, not by guessing at input.** Any scroll
 *   up — wheel, touch, keyboard, a dragged scrollbar — leaves the live end;
 *   reaching the end again rejoins it. Following only ever scrolls down, so it
 *   can never be mistaken for the reader, and no timers are needed to tell the
 *   two apart.
 * - **Growth is followed instantly.** A stream grows a few pixels at a time,
 *   and a smooth scroll chasing it lags a line behind and stutters.
 * - **Sending a message brings you back.** A new message from the person
 *   always rejoins the end, wherever they had scrolled to.
 * - **A "Jump to latest" pill** appears while you are away. It turns into "New
 *   messages" when something arrives that you have not seen.
 * - **With `rail`**, ticks beside the transcript mark every message: the
 *   person's turns longer than the replies, the one you are reading
 *   highlighted. Hovering or focusing a tick previews the message, and
 *   choosing it scrolls there. The rail is one tab stop with arrow keys
 *   between ticks.
 *
 * Children are anything; messages are found by the `data-slot` that Forme's
 * ChatMessage and Message set. The transcript is a `log`, so new messages
 * are announced; pass `busy` while a reply streams.
 */
export function MessageScroller({
  label = "Conversation",
  follow = true,
  threshold = 48,
  rail = false,
  busy,
  onFollowChange,
  className,
  contentClassName,
  children,
  ...props
}: MessageScrollerProps) {
  const viewport = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const messages = useRef<HTMLElement[]>([]);
  const following = useRef(true);
  const lastTop = useRef(0);
  const lastHeight = useRef(0);
  const people = useRef<number | null>(null);

  const [pinned, setPinned] = useState(true);
  const [unread, setUnread] = useState(false);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [active, setActive] = useState(0);
  const [overflowing, setOverflowing] = useState(false);

  const pin = useEffectEvent((next: boolean) => {
    if (following.current === next) return;
    following.current = next;
    setPinned(next);
    if (next) setUnread(false);
    onFollowChange?.(next);
  });

  const toEnd = useEffectEvent((smooth: boolean) => {
    const node = viewport.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: smooth ? behaviour() : "auto" });
  });

  // The message being read: the last one whose top has passed the upper third.
  const locate = useEffectEvent(() => {
    const node = viewport.current;
    const list = messages.current;
    if (!node || !list.length) return;
    const atEnd = node.scrollHeight - node.scrollTop - node.clientHeight <= threshold;
    const line = node.getBoundingClientRect().top + node.clientHeight / 3;
    let index = 0;
    if (atEnd) index = list.length - 1;
    else list.forEach((message, i) => message.getBoundingClientRect().top <= line && (index = i));
    setActive(index);
  });

  const collect = useEffectEvent(() => {
    const root = content.current;
    const node = viewport.current;
    if (!root || !node) return;
    const list = [...root.querySelectorAll<HTMLElement>(MESSAGE)];
    messages.current = list;

    const fromPerson = list.filter((message) => message.dataset.from === "user").length;
    if (people.current !== null && fromPerson > people.current) {
      pin(true);
      toEnd(true);
    }
    people.current = fromPerson;

    const next = list.map((message) => ({
      from: message.dataset.from ?? "",
      text: textOf(message),
    }));
    setMarks((current) =>
      current.length === next.length &&
      current.every((mark, i) => mark.from === next[i]?.from && mark.text === next[i]?.text)
        ? current
        : next,
    );
    setOverflowing(node.scrollHeight > node.clientHeight + 1);
    locate();
  });

  // Start at the end, before the first paint, so a long history never flashes its top.
  useLayoutEffect(() => {
    const node = viewport.current;
    if (!node || !follow) return;
    node.scrollTop = node.scrollHeight;
    lastTop.current = node.scrollTop;
  }, [follow]);

  useEffect(() => {
    const root = content.current;
    const node = viewport.current;
    if (!root || !node) return;

    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => collect());
    };

    const resize = new ResizeObserver(() => {
      const grew = node.scrollHeight > lastHeight.current;
      lastHeight.current = node.scrollHeight;
      if (following.current && follow) node.scrollTop = node.scrollHeight;
      else if (grew) setUnread(true);
      schedule();
    });
    resize.observe(root);
    resize.observe(node);

    const mutation = new MutationObserver(schedule);
    mutation.observe(root, { childList: true, subtree: true, characterData: true });
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      mutation.disconnect();
    };
  }, [follow]);

  function onScroll() {
    const node = viewport.current;
    if (!node) return;
    const distance = node.scrollHeight - node.scrollTop - node.clientHeight;
    // At the end wins first: content shrinking under a pinned reader also moves
    // the scroll up, and must not count as them leaving.
    if (distance <= threshold) pin(true);
    else if (node.scrollTop < lastTop.current - 1) pin(false);
    lastTop.current = node.scrollTop;
    locate();
  }

  function jump(index: number) {
    const node = viewport.current;
    const target = messages.current[index];
    if (!node || !target) return;
    setActive(index);
    if (index === messages.current.length - 1) {
      pin(true);
      toEnd(true);
      return;
    }
    pin(false);
    const top =
      node.scrollTop + target.getBoundingClientRect().top - node.getBoundingClientRect().top - 12;
    node.scrollTo({ top, behavior: behaviour() });
  }

  const showRail = rail && overflowing && marks.length > 1;

  return (
    <div data-slot="message-scroller" className={cn("relative flex min-h-0", className)} {...props}>
      <section
        ref={viewport}
        aria-label={label}
        // A scroll container must be reachable without a mouse, or the keyboard
        // cannot scroll the history. Not interactive, but focusable on purpose.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onScroll={onScroll}
        className={cn(
          "h-full min-w-0 flex-1 overflow-y-auto overscroll-contain rounded-[inherit] outline-none [overflow-anchor:none] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          // The rail does the scrollbar's job, so the bar steps aside for it.
          rail && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
      >
        <div ref={content} role="log" aria-busy={busy || undefined} className={contentClassName}>
          {children}
        </div>
      </section>

      {/* Its column is kept even while hidden, so the transcript does not
          rewrap the moment it overflows. */}
      {rail ? (
        <div className="relative w-7 shrink-0">
          {showRail ? (
            <TooltipProvider>
              <Toolbar.Root
                orientation="vertical"
                aria-label="Messages"
                className="absolute inset-y-3 end-0 flex w-7 animate-fade-in flex-col justify-center"
              >
                {marks.map((mark, index) => {
                  const current = index === active;
                  const who = mark.from === "user" ? "You" : "Assistant";
                  return (
                    <Tooltip key={index}>
                      <TooltipTrigger asChild>
                        <Toolbar.Button
                          aria-label={`Message ${index + 1} of ${marks.length}, ${who}`}
                          aria-current={current ? "location" : undefined}
                          onClick={() => jump(index)}
                          className="group/tick flex h-3 min-h-0.5 w-7 shrink cursor-pointer items-center justify-end rounded-xs pe-1 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                        >
                          <span
                            aria-hidden
                            className={cn(
                              "h-0.5 rounded-full transition-[width] duration-standard ease-standard group-hover/tick:bg-foreground",
                              current
                                ? "w-5 bg-foreground"
                                : mark.from === "user"
                                  ? "w-3 bg-text-tertiary"
                                  : "w-2 bg-line",
                            )}
                          />
                        </Toolbar.Button>
                      </TooltipTrigger>
                      <TooltipContent side="left" sideOffset={4} className="w-60">
                        <span className="block text-caption-2-semibold text-muted-foreground">
                          {who}
                        </span>
                        <span className="line-clamp-3">{mark.text || "Empty message"}</span>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </Toolbar.Root>
            </TooltipProvider>
          ) : null}
        </div>
      ) : null}

      {/* Kept mounted so it can leave as well as arrive; inert while hidden. */}
      <button
        type="button"
        inert={pinned}
        onClick={() => {
          pin(true);
          toEnd(true);
        }}
        className={cn(
          "absolute bottom-3 left-1/2 flex h-8 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full floating ps-2.5 pe-3 text-caption-1-medium text-foreground hover:bg-none hover:bg-accent",
          "transition-[opacity,translate,scale,filter] duration-standard ease-entrance",
          pinned &&
            "pointer-events-none translate-y-2 scale-96 opacity-0 blur-[2px] duration-fast ease-exit",
        )}
      >
        <ArrowDown aria-hidden className="size-3.5" />
        {unread ? "New messages" : "Jump to latest"}
        {unread ? (
          <span aria-hidden className="size-1.5 animate-dot-in rounded-full bg-primary" />
        ) : null}
      </button>
    </div>
  );
}
