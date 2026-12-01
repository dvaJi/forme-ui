"use client";

import { Check, Copy, FileAudio } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import { cn } from "../../lib/cn";
import { AudioPlayer } from "../../components/audio-player/audio-player";
import type { AudioPlayerHandle } from "../../components/audio-player/audio-player";
import { Transcript } from "../../components/transcript/transcript";
import type { TranscriptSegment } from "../../components/transcript/transcript";
import { NumberFlow } from "../../components/number-flow/number-flow";
import { Waveform } from "../../components/waveform/waveform";

export interface TranscriptPlayerProps {
  src: string | Blob;
  segments: readonly TranscriptSegment[];
  title: ReactNode;
  /** A line under the title: the language, who was recorded, when. */
  meta?: ReactNode;
  className?: string;
}

/** The shape WhisperX and `whisper-timestamped` return, word timings included. */
export interface WhisperSegment {
  start: number;
  end: number;
  text: string;
  speaker?: string;
  words?: { word: string; start?: number; end?: number }[];
}

/**
 * WhisperX output to transcript segments. Words the aligner could not place
 * (numbers, mostly) arrive without timings; they borrow their neighbour's, so
 * the text stays whole and the marker never jumps backwards.
 */
export function fromWhisper(segments: readonly WhisperSegment[]): TranscriptSegment[] {
  return segments.map((segment) => {
    let clock = segment.start;
    return {
      start: segment.start,
      end: segment.end,
      text: segment.text.trim(),
      speaker: segment.speaker,
      words: segment.words?.map((word) => {
        const start = word.start ?? clock;
        clock = word.end ?? start;
        return { text: word.word.trim(), start, end: clock };
      }),
    };
  });
}

function stamp(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/**
 * A recording and its transcript as one surface. The player is the clock: it
 * reports the time, the transcript marks the line and word being spoken, and
 * a click on any line or word seeks the player there and plays. The skip
 * buttons step line by line, and the waveform is marked where each begins.
 */
export function TranscriptPlayer({ src, segments, title, meta, className }: TranscriptPlayerProps) {
  const player = useRef<AudioPlayerHandle>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const line = segments.findLastIndex((segment) => segment.start <= time);

  async function copy() {
    const text = segments.map((segment) => `[${stamp(segment.start)}] ${segment.text}`).join("\n");
    await navigator.clipboard.writeText(text);
    setCopied(true);
  }

  return (
    <section
      data-slot="transcript-player"
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card lit edge",
        className,
      )}
    >
      <header className="flex items-center gap-3 border-b border-border px-4 py-3.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-brand-subtle text-brand-strong">
          {/* The file icon comes alive while the recording plays. */}
          {playing ? (
            <Waveform
              key="live"
              state="speaking"
              bars={4}
              aria-label=""
              className="h-4 animate-icon-swap text-brand-strong"
            />
          ) : (
            <FileAudio key="still" aria-hidden className="size-4 animate-icon-swap" />
          )}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="truncate text-body-medium text-foreground">{title}</h2>
          <p className="truncate text-caption-1-medium text-muted-foreground">
            {meta ?? `${segments.length} segments`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {/* Which line is playing, with digits that roll as it moves on. */}
          <span className="hidden items-baseline gap-1 text-caption-1-medium text-muted-foreground tnum sm:inline-flex">
            <NumberFlow
              value={Math.max(1, line + 1)}
              className={line >= 0 ? "text-foreground" : undefined}
            />
            <span>of {segments.length}</span>
          </span>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? "Transcript copied" : "Copy transcript"}
            className="grid size-8 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:bg-ghost-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copied ? (
              <Check aria-hidden className="size-4 animate-icon-swap text-success-strong" />
            ) : (
              <Copy aria-hidden className="size-4" />
            )}
          </button>
        </div>
      </header>

      <Transcript
        segments={segments}
        time={time}
        playing={playing}
        onSeek={(seconds) => player.current?.seek(seconds, { play: true })}
        className="max-h-96 min-h-0 flex-1 p-2"
      />

      <footer className="border-t border-border p-2">
        <AudioPlayer
          ref={player}
          src={src}
          markers={segments.map((segment) => segment.start)}
          onTimeUpdate={setTime}
          onPlayingChange={setPlaying}
          aria-label="Recording"
          // Inside the card the player is a well, not a second card.
          className="border-transparent bg-none bg-muted shadow-none"
        />
      </footer>
    </section>
  );
}
