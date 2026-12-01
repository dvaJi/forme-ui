"use client";

import { useEffect, useState } from "react";

import { VoicePicker } from "./voice-picker";
import type { Voice } from "./voice-picker";

const voices: (Voice & { pitch: number; rate: number })[] = [
  {
    id: "aria",
    name: "Aria",
    description: "Bright and quick, for notifications.",
    group: "English",
    tags: ["US"],
    pitch: 1.3,
    rate: 1.1,
  },
  {
    id: "rowan",
    name: "Rowan",
    description: "Low, unhurried, good for long reads.",
    group: "English",
    tags: ["UK"],
    pitch: 0.75,
    rate: 0.9,
  },
  {
    id: "mei",
    name: "Mei",
    description: "Warm mid-range with a clear finish.",
    group: "English",
    tags: ["AU", "New"],
    pitch: 1.1,
    rate: 1,
  },
  {
    id: "theo",
    name: "Theo",
    description: "Even and neutral, for product tours.",
    group: "English",
    tags: ["US"],
    pitch: 0.95,
    rate: 1,
  },
  {
    id: "lucia",
    name: "Lucía",
    description: "Calm and close, like a podcast host.",
    group: "Spanish",
    tags: ["ES"],
    pitch: 1.05,
    rate: 0.95,
  },
  {
    id: "mateo",
    name: "Mateo",
    description: "Energetic and crisp.",
    group: "Spanish",
    tags: ["MX"],
    pitch: 0.85,
    rate: 1.1,
  },
];

export function VoicePickerDemo() {
  const [voice, setVoice] = useState("mei");
  const [previewing, setPreviewing] = useState<string | null>(null);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  // The browser's own speech engine stands in for a TTS model: each voice is
  // the same sentence at its own pitch and pace.
  function preview(next: Voice) {
    const synth = window.speechSynthesis;
    synth?.cancel();
    if (previewing === next.id || !synth) {
      setPreviewing(null);
      return;
    }
    const settings = voices.find((v) => v.id === next.id)!;
    const utterance = new SpeechSynthesisUtterance(
      next.group === "Spanish"
        ? `Hola, soy ${next.name}.`
        : `Hi, I'm ${next.name}. How can I help today?`,
    );
    utterance.lang = next.group === "Spanish" ? "es-ES" : "en-US";
    utterance.pitch = settings.pitch;
    utterance.rate = settings.rate;
    utterance.onend = () => setPreviewing((current) => (current === next.id ? null : current));
    setPreviewing(next.id);
    synth.speak(utterance);
  }

  return (
    <VoicePicker
      className="max-w-xl"
      voices={voices}
      value={voice}
      onValueChange={setVoice}
      onPreview={preview}
      previewing={previewing}
    />
  );
}
