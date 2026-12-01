"use client";

import { useState } from "react";

import { cn } from "../../../lib/cn";
import { Waveform } from "../../waveform/waveform";
import { AudioPlayer } from "../audio-player";

export function NowPlayingExample() {
  const [playing, setPlaying] = useState(false);

  return (
    <article className="flex w-full max-w-2xl flex-col gap-4 rounded-3xl border border-border bg-card p-4 lit edge sm:flex-row sm:items-center">
      <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl border border-border sm:w-36">
        {/* The art leans in while the recording plays: the card's one sign of life at a glance. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/lake.webp"
          alt=""
          className={cn(
            "size-full object-cover transition-[scale] duration-modal ease-standard",
            playing && "scale-105",
          )}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <p className="flex h-4 items-center gap-2 text-caption-1-medium text-muted-foreground">
            {playing ? (
              <>
                <Waveform
                  state="speaking"
                  bars={4}
                  aria-label=""
                  className="h-3 animate-enter text-brand-strong"
                />
                <span className="animate-enter text-brand-strong">Now playing</span>
              </>
            ) : (
              "Recording · 8 kHz"
            )}
          </p>
          <h3 className="truncate text-title-2-semibold text-foreground">Harvard sentences</h3>
          <p className="text-body-2-regular text-muted-foreground">
            Open Speech Repository, list 50 — eleven sentences read for speech testing.
          </p>
        </div>

        <AudioPlayer
          src="/audio/harvard-sentences.wav"
          onPlayingChange={setPlaying}
          // A card has room for the essentials only: a plain seek bar, no speed
          // button, and volume tucked behind its icon.
          waveform={false}
          speed={false}
          volume="popover"
          aria-label="Harvard sentences"
          // Inside the card the player is a well, not a second card.
          className="border-transparent bg-none bg-muted shadow-none"
        />
      </div>
    </article>
  );
}
