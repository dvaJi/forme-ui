"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { SortableList } from "../../sortable-list/sortable-list";
import { FileDropzone, formatBytes } from "../file-dropzone";

interface Shot {
  id: string;
  name: string;
  size: number;
  src: string;
  local: boolean;
}

const saved: Shot[] = [
  { id: "city", name: "city.webp", size: 214_000, src: "/images/city.webp", local: false },
  { id: "lake", name: "lake.webp", size: 176_000, src: "/images/lake.webp", local: false },
  { id: "glacier", name: "glacier.webp", size: 190_000, src: "/images/glacier.webp", local: false },
];

export function SortableExample() {
  const [shots, setShots] = useState<Shot[]>(saved);
  const [urls] = useState(() => new Set<string>());
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  function remove(shot: Shot) {
    if (shot.local) {
      URL.revokeObjectURL(shot.src);
      urls.delete(shot.src);
    }
    setShots((current) => current.filter((entry) => entry.id !== shot.id));
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <FileDropzone
        label="Add listing photos"
        hint="The first photo is the cover. Drag the handles to reorder."
        accept="image/*"
        className="py-7"
        onFiles={(files) =>
          setShots((current) => [
            ...current,
            ...files.map((file) => {
              const src = URL.createObjectURL(file);
              urls.add(src);
              return {
                id: crypto.randomUUID(),
                name: file.name,
                size: file.size,
                src,
                local: true,
              };
            }),
          ])
        }
      />

      <SortableList
        label="Listing photos"
        items={shots}
        onReorder={setShots}
        getId={(shot) => shot.id}
        getLabel={(shot) => shot.name}
        renderItem={(shot) => {
          const cover = shots[0]?.id === shot.id;
          return (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shot.src}
                alt=""
                className="size-11 shrink-0 rounded-md border border-border object-cover"
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="flex items-center gap-2">
                  <span className="truncate text-body-2-medium text-foreground">{shot.name}</span>
                  {cover ? (
                    <span className="shrink-0 animate-enter rounded-sm bg-brand-subtle px-1.5 text-caption-2-medium text-brand-strong">
                      Cover
                    </span>
                  ) : null}
                </span>
                <span className="text-caption-1-regular text-muted-foreground tnum">
                  {formatBytes(shot.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => remove(shot)}
                aria-label={`Remove ${shot.name}`}
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:bg-ghost-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </div>
          );
        }}
      />
    </div>
  );
}
