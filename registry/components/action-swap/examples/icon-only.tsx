"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";

import { ActionSwap } from "../action-swap";

export function IconOnlyExample() {
  return (
    <div className="flex items-center gap-2">
      <ActionSwap
        iconOnly
        variant="primary"
        items={[
          { id: "play", label: "Play", icon: <Play /> },
          { id: "pause", label: "Pause", icon: <Pause /> },
        ]}
      />
      <ActionSwap
        iconOnly
        variant="ghost"
        animation="roll"
        items={[
          { id: "sound", label: "Mute", icon: <Volume2 /> },
          { id: "muted", label: "Unmute", icon: <VolumeX /> },
        ]}
      />
    </div>
  );
}
