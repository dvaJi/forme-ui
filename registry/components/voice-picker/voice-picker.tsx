"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { Play, Square } from "lucide-react";
import { useId } from "react";

import { cn } from "../../lib/cn";
import { Waveform } from "../waveform/waveform";

export interface Voice {
  id: string;
  name: string;
  /** One line on how it sounds: "Warm, unhurried, mid-range". */
  description?: string;
  /** Voices with the same group are listed together under it, in first-seen order. */
  group?: string;
  /** Short facts shown as chips: an accent, a language, "New". */
  tags?: readonly string[];
}

export interface VoicePickerProps {
  voices: readonly Voice[];
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /**
   * Called to play or stop a sample. Without it there is no preview button.
   * Synthesise or fetch the sample here; the picker only shows which is playing.
   */
  onPreview?: (voice: Voice) => void;
  /** The id of the voice whose sample is playing, if any. */
  previewing?: string | null;
  label?: string;
  className?: string;
}

function groupVoices(voices: readonly Voice[]) {
  const groups = new Map<string, Voice[]>();
  for (const voice of voices) {
    const key = voice.group ?? "";
    groups.set(key, [...(groups.get(key) ?? []), voice]);
  }
  return [...groups];
}

/**
 * Choosing a text-to-speech voice is choosing by ear, so every option can be
 * heard before it is picked. It is one radio group — arrow keys move through
 * every voice, across groups — and each card carries a play button beside the
 * radio rather than inside it, so the two never fight over a click.
 */
export function VoicePicker({
  voices,
  value,
  defaultValue,
  onValueChange,
  onPreview,
  previewing = null,
  label = "Voice",
  className,
}: VoicePickerProps) {
  const labelId = useId();

  return (
    <div data-slot="voice-picker" className={cn("flex w-full flex-col gap-3", className)}>
      <span id={labelId} className="text-body-medium text-foreground">
        {label}
      </span>
      <RadioGroupPrimitive
        aria-labelledby={labelId}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => {
          if (typeof next === "string") onValueChange?.(next);
        }}
        className="flex flex-col gap-4"
      >
        {groupVoices(voices).map(([group, members]) => (
          <div key={group} role="presentation" className="flex flex-col gap-2">
            {group ? (
              <span className="text-caption-1-medium text-muted-foreground">{group}</span>
            ) : null}
            <div className="grid gap-2 sm:grid-cols-2">
              {members.map((voice) => {
                const playing = previewing === voice.id;
                return (
                  <div
                    key={voice.id}
                    className={cn(
                      "group/voice relative flex rounded-xl border border-border bg-card lit edge",
                      "hover:border-control-border-hover",
                      "has-[[data-checked]]:border-primary has-[[data-checked]]:bg-none has-[[data-checked]]:bg-brand-subtle",
                    )}
                  >
                    <RadioPrimitive.Root
                      value={voice.id}
                      className={cn(
                        "flex min-w-0 flex-1 cursor-pointer items-start gap-3 rounded-xl p-3 text-left outline-none",
                        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        onPreview && "pr-12",
                      )}
                    >
                      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-control-border bg-card well group-has-[[data-checked]]/voice:border-transparent group-has-[[data-checked]]/voice:bg-button-primary">
                        <RadioPrimitive.Indicator className="size-1.5 rounded-full bg-primary-foreground animate-dot-in data-[unchecked]:hidden" />
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="truncate text-body-medium text-foreground group-has-[[data-checked]]/voice:text-brand-strong">
                          {voice.name}
                        </span>
                        {voice.description ? (
                          <span className="text-body-2-regular text-muted-foreground">
                            {voice.description}
                          </span>
                        ) : null}
                        {voice.tags?.length ? (
                          <span className="flex flex-wrap gap-1 pt-0.5">
                            {voice.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-sm bg-muted px-1.5 text-caption-2-medium text-muted-foreground"
                              >
                                {tag}
                              </span>
                            ))}
                          </span>
                        ) : null}
                      </span>
                    </RadioPrimitive.Root>
                    {onPreview ? (
                      <button
                        type="button"
                        onClick={() => onPreview(voice)}
                        aria-label={
                          playing ? `Stop ${voice.name} sample` : `Play ${voice.name} sample`
                        }
                        aria-pressed={playing}
                        className="absolute top-2.5 right-2.5 grid size-8 cursor-pointer place-items-center rounded-md border border-button-secondary bg-button-secondary text-foreground outline-none hover:border-control-border-hover/60 active:border-control-border-active/40 focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {playing ? (
                          <>
                            <Waveform
                              state="speaking"
                              bars={3}
                              aria-label=""
                              className="h-3.5 group-hover/voice:hidden"
                            />
                            <Square
                              aria-hidden
                              className="hidden size-3 fill-current group-hover/voice:block"
                            />
                          </>
                        ) : (
                          <Play aria-hidden className="size-3.5 translate-x-px fill-current" />
                        )}
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </RadioGroupPrimitive>
    </div>
  );
}
