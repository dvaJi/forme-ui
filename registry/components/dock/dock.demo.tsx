"use client";

import { Calendar, Camera, FolderOpen, Mail, Music, Settings, SquareTerminal } from "lucide-react";
import { useState } from "react";

import { Dock } from "./dock";

const apps = [
  { label: "Finder", icon: <FolderOpen /> },
  { label: "Mail", icon: <Mail /> },
  { label: "Calendar", icon: <Calendar /> },
  { label: "Music", icon: <Music /> },
  { label: "Photos", icon: <Camera /> },
  { label: "Terminal", icon: <SquareTerminal /> },
  { label: "Settings", icon: <Settings /> },
];

export function DockDemo() {
  const [open, setOpen] = useState<string[]>(["Finder", "Music"]);

  return (
    <div className="flex w-full flex-col items-center gap-4 pt-10">
      <Dock
        label="Applications"
        items={apps.map((app) => ({
          ...app,
          active: open.includes(app.label),
          onClick: () =>
            setOpen((current) =>
              current.includes(app.label)
                ? current.filter((name) => name !== app.label)
                : [...current, app.label],
            ),
        }))}
      />
      <p className="text-caption-1-regular text-muted-foreground">
        Hover along the row. Click an app to open or quit it.
      </p>
    </div>
  );
}
