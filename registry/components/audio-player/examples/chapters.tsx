"use client";

import { useRef, useState } from "react";

import { cn } from "../../../lib/cn";
import { AudioPlayer, formatTime } from "../audio-player";
import type { AudioPlayerHandle } from "../audio-player";

// Chapter starts in seconds, as an episode's show notes would list them.
const chapters = [
  { start: 0, title: "Tales and a barred door" },
  { start: 11.1, title: "Ripe pears and a wet carpet" },
  { start: 19.5, title: "A kite that stayed aloft" },
  { start: 28.8, title: "A crowded room, said twice" },
  { start: 41.9, title: "An orchid and a June beetle" },
];
const END = 52;

export function ChaptersExample() {
  const player = useRef<AudioPlayerHandle>(null);
  const [time, setTime] = useState(0);
  const current = chapters.findLastIndex((chapter) => chapter.start <= time);

  return (
    <article className="flex w-full max-w-xl flex-col gap-4 rounded-3xl border border-border bg-card p-4 lit edge">
      <header className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/cover2.webp"
          alt=""
          className="size-14 shrink-0 rounded-xl border border-border object-cover"
        />
        <div className="min-w-0">
          <p className="text-caption-1-medium text-muted-foreground">Episode 50</p>
          <h3 className="truncate text-body-medium text-foreground">The Harvard sentences</h3>
          <p className="text-caption-1-regular text-muted-foreground">
            {chapters.length} chapters · {formatTime(END)}
          </p>
        </div>
      </header>

      <AudioPlayer
        ref={player}
        src="/audio/harvard-sentences.wav"
        markers={chapters.map((chapter) => chapter.start)}
        onTimeUpdate={setTime}
        aria-label="Episode 50"
        // Inside the card the player is a well, not a second card.
        className="border-transparent bg-none bg-muted shadow-none"
      />

      <ol aria-label="Chapters" className="flex flex-col gap-0.5">
        {chapters.map((chapter, index) => {
          const active = index === current;
          const end = chapters[index + 1]?.start ?? END;
          const fill = active ? Math.min(1, (time - chapter.start) / (end - chapter.start)) : 0;
          return (
            <li key={chapter.start}>
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => player.current?.seek(chapter.start, { play: true })}
                className={cn(
                  "relative flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-md px-2.5 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "bg-muted" : "hover:bg-accent",
                )}
              >
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-sm text-caption-1-semibold tnum",
                    active ? "bg-brand-subtle text-brand-strong" : "text-muted-foreground",
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate text-body-2-medium",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {chapter.title}
                </span>
                <span className="shrink-0 text-caption-1-medium text-muted-foreground tnum">
                  {formatTime(chapter.start)}
                </span>
                {/* How far through the chapter playback is, along its bottom edge. */}
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary"
                  style={{ scale: `${fill} 1` }}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
