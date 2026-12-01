"use client";

import { useRef, useState } from "react";

import { Button } from "../button/button";
import { AudioPlayer, formatTime } from "./audio-player";
import type { AudioPlayerHandle } from "./audio-player";

// Anything can drive the player through its handle: here, a list of
// bookmarks that each seek and play.
const bookmarks = [
  { label: "Tales", at: 2.7 },
  { label: "Pears", at: 11.1 },
  { label: "Kite", at: 19.5 },
  { label: "Orchid", at: 41.9 },
];

export function AudioPlayerDemo() {
  const player = useRef<AudioPlayerHandle>(null);
  const [time, setTime] = useState(0);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <AudioPlayer
        ref={player}
        src="/audio/harvard-sentences.wav"
        onTimeUpdate={setTime}
        aria-label="Harvard sentences"
      />
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-caption-1-medium text-muted-foreground">Jump to</span>
        {bookmarks.map((bookmark) => (
          <Button
            key={bookmark.label}
            variant="secondary"
            size="small"
            onClick={() => player.current?.seek(bookmark.at, { play: true })}
          >
            {bookmark.label}
            <span className="text-muted-foreground tnum">{formatTime(bookmark.at)}</span>
          </Button>
        ))}
        <span className="ml-auto text-caption-1-medium text-muted-foreground tnum">
          Reported: {time.toFixed(1)}s
        </span>
      </div>
    </div>
  );
}
