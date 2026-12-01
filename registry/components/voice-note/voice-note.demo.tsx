"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { synthClip } from "../audio-player/demo-clip";
import { VoiceButton } from "../voice-button/voice-button";
import type { VoiceButtonState } from "../voice-button/voice-button";
import { VoiceNote } from "./voice-note";

interface Note {
  id: number;
  createdAt: Date;
  transcript?: string;
}

const dictations = [
  "Pick up the framed print on the way home, the shop closes at six.",
  "Idea for the newsletter: a short piece on how the team plans a release.",
  "Ask Sam whether the venue can do a vegetarian menu for forty.",
];

function clipFor(seed: number) {
  return synthClip(
    Array.from({ length: 8 + seed * 2 }, (_, i) => ({
      start: 0.3 + i * 0.45,
      end: 0.62 + i * 0.45,
    })),
    1 + (8 + seed * 2) * 0.45,
  );
}

export function VoiceNoteDemo() {
  const clips = useMemo(() => [0, 1, 2].map(clipFor), []);
  const [state, setState] = useState<VoiceButtonState>("idle");
  const [notes, setNotes] = useState<Note[]>(() => [
    {
      id: 1,
      createdAt: new Date(Date.now() - 3 * 60_000),
      transcript: "Book the dentist for next Tuesday morning, and move the gym to the evening.",
    },
    {
      id: 0,
      createdAt: new Date(Date.now() - 26 * 3_600_000),
      transcript:
        "The client liked the second direction. Send them the revised timeline by Friday.",
    },
  ]);
  const next = useRef(2);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function stop() {
    const id = next.current++;
    setNotes((current) => [{ id, createdAt: new Date() }, ...current]);
    setState("processing");
    timers.current.push(
      setTimeout(() => {
        setNotes((current) =>
          current.map((note) =>
            note.id === id ? { ...note, transcript: dictations[id % dictations.length] } : note,
          ),
        );
        setState("idle");
      }, 2200),
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <VoiceButton
        mode="toggle"
        state={state}
        onStart={() => setState("recording")}
        onStop={stop}
        className="self-center"
      />
      <div className="flex flex-col gap-3">
        {notes.map((note) => (
          <VoiceNote
            key={note.id}
            src={clips[note.id % clips.length]}
            createdAt={note.createdAt}
            transcript={note.transcript}
            transcribing={!note.transcript}
            onDelete={() => setNotes((current) => current.filter((n) => n.id !== note.id))}
          />
        ))}
      </div>
    </div>
  );
}
