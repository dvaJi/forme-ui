"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "../../../lib/cn";
import { Kbd } from "../../kbd/kbd";
import { AudioPlayer, formatTime } from "../audio-player";
import type { AudioPlayerHandle } from "../audio-player";

const shortcuts = [
  { keys: ["Space", "K"], label: "Play or pause" },
  { keys: ["J", "L"], label: "Back or forward 10s" },
  { keys: ["←", "→"], label: "Back or forward 5s" },
  { keys: ["M"], label: "Mute" },
  { keys: ["0–9"], label: "Jump to 0–90%" },
];

export function KeyboardExample() {
  const region = useRef<HTMLDivElement>(null);
  const player = useRef<AudioPlayerHandle>(null);
  // The last action, keyed so the confirmation replays on every press.
  const [flash, setFlash] = useState({ id: 0, text: "", shown: false });

  useEffect(() => {
    const element = region.current;
    if (!element) return;

    function onKeyDown(event: KeyboardEvent) {
      const audio = player.current?.element;
      const target = event.target as HTMLElement;
      // Buttons and sliders inside the player own Space and the arrow keys.
      if (!audio || event.metaKey || event.ctrlKey || event.altKey) return;
      if (target.closest("button, [role=slider], input")) {
        if (event.key === " " || event.key.startsWith("Arrow")) return;
      }

      const skip = (by: number) => {
        player.current?.seek(audio.currentTime + by);
        return `${by > 0 ? "+" : "−"}${Math.abs(by)}s`;
      };
      const key = event.key.toLowerCase();
      let text: string | null = null;
      if (key === " " || key === "k") {
        text = audio.paused ? "Play" : "Pause";
        player.current?.toggle();
      } else if (key === "j") text = skip(-10);
      else if (key === "l") text = skip(10);
      else if (key === "arrowleft") text = skip(-5);
      else if (key === "arrowright") text = skip(5);
      else if (key === "m") {
        audio.muted = !audio.muted;
        text = audio.muted ? "Muted" : "Sound on";
      } else if (/^[0-9]$/.test(key) && Number.isFinite(audio.duration)) {
        const at = (Number(key) / 10) * audio.duration;
        player.current?.seek(at);
        text = formatTime(at);
      }
      if (text === null) return;
      event.preventDefault();
      setFlash((current) => ({ id: current.id + 1, text: text!, shown: true }));
    }

    element.addEventListener("keydown", onKeyDown);
    return () => element.removeEventListener("keydown", onKeyDown);
  }, []);

  // Keeps its text while it fades, so the exit is a fade and not a blank.
  useEffect(() => {
    if (!flash.shown) return;
    const timer = setTimeout(() => setFlash((current) => ({ ...current, shown: false })), 900);
    return () => clearTimeout(timer);
  }, [flash]);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      {/* The shortcuts apply while focus is anywhere in here, so they never
          fight the page's own keys. Click the bar or tab in to start. */}
      <div
        ref={region}
        role="group"
        aria-label="Audio player with keyboard shortcuts"
        aria-keyshortcuts="Space K J L ArrowLeft ArrowRight M"
        // A tab stop of its own, so the shortcuts work before any control is focused.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="relative rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <AudioPlayer
          ref={player}
          src="/audio/harvard-sentences.wav"
          aria-label="Harvard sentences"
        />
        <span
          key={flash.id}
          aria-live="polite"
          className={cn(
            "pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 -translate-y-full rounded-md floating px-2.5 py-1 text-caption-1-semibold text-foreground tnum",
            flash.shown
              ? "animate-enter"
              : "opacity-0 transition-[opacity] duration-fast ease-exit",
          )}
        >
          {flash.text}
        </span>
      </div>

      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {shortcuts.map((shortcut) => (
          <div key={shortcut.label} className="flex items-center justify-between gap-3">
            <dt className="text-body-2-regular text-muted-foreground">{shortcut.label}</dt>
            <dd className="flex items-center gap-1">
              {shortcut.keys.map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
