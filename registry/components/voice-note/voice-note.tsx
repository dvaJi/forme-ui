import { Mic, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { AudioPlayer } from "../audio-player/audio-player";
import { Waveform } from "../waveform/waveform";

export interface VoiceNoteProps {
  /** The recording. Without it the card is text only. */
  src?: string | Blob;
  /** What was said. Leave it out while the recording is still being transcribed. */
  transcript?: ReactNode;
  /** Shows the transcribing state instead of the transcript. */
  transcribing?: boolean;
  createdAt: Date;
  title?: ReactNode;
  /** Shows a delete button. Ask for confirmation in here if the note matters. */
  onDelete?: () => void;
  className?: string;
}

const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

function relative(date: Date) {
  const seconds = (date.getTime() - Date.now()) / 1000;
  const format = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

/**
 * One entry in a list of voice notes: when it was recorded, what was said and
 * the recording to check it against. While the speech model is still working
 * the transcript is a waveform and two placeholder lines, which the text
 * replaces in place — the card does not change size by much, so a list of them
 * does not jump.
 */
export function VoiceNote({
  src,
  transcript,
  transcribing = false,
  createdAt,
  title = "Voice note",
  onDelete,
  className,
}: VoiceNoteProps) {
  return (
    <article
      data-slot="voice-note"
      aria-busy={transcribing || undefined}
      className={cn(
        "group/note flex w-full flex-col gap-3 rounded-xl border border-border bg-card p-4 lit edge",
        className,
      )}
    >
      <header className="flex items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-brand-subtle text-brand-strong">
          <Mic aria-hidden className="size-4" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="truncate text-body-medium text-foreground">{title}</h3>
          <time
            dateTime={createdAt.toISOString()}
            title={createdAt.toLocaleString()}
            // Relative time is "now"-dependent, so server and client can differ by a minute.
            suppressHydrationWarning
            className="text-caption-1-medium text-muted-foreground"
          >
            {relative(createdAt)}
          </time>
        </div>
        {onDelete ? (
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete voice note"
            // Revealed on hover for a quiet list, but always there for touch and the keyboard.
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:bg-ghost-hover hover:text-destructive-strong focus-visible:ring-2 focus-visible:ring-ring pointer-fine:opacity-0 pointer-fine:group-hover/note:opacity-100 pointer-fine:focus-visible:opacity-100"
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        ) : null}
      </header>

      {transcribing ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Waveform state="thinking" bars={5} aria-label="" className="h-4" />
            <span className="text-body-2-regular text-muted-foreground">Transcribing…</span>
          </div>
          <span aria-hidden className="h-3 w-full animate-pulse-soft rounded-sm bg-muted" />
          <span aria-hidden className="h-3 w-2/3 animate-pulse-soft rounded-sm bg-muted" />
        </div>
      ) : transcript ? (
        <p className="text-body-regular text-foreground">{transcript}</p>
      ) : null}

      {src ? (
        <AudioPlayer
          src={src}
          aria-label="Recording"
          // Inside a card the player is a well, not a second card.
          className="border-transparent bg-none bg-muted shadow-none"
        />
      ) : null}
    </article>
  );
}
