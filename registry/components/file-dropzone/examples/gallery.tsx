"use client";

import { ImagePlus, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "../../button/button";
import { FileDropzone, formatBytes } from "../file-dropzone";

interface Photo {
  id: string;
  name: string;
  size: number;
  src: string;
  /** Object URLs are ours to release; saved photos are not. */
  local: boolean;
}

// Photos already saved, as an edit form would load them.
const saved: Photo[] = [
  { id: "coast", name: "coast.webp", size: 182_000, src: "/images/coast.webp", local: false },
  { id: "dunes", name: "dunes.webp", size: 164_000, src: "/images/dunes.webp", local: false },
  { id: "forest", name: "forest.webp", size: 201_000, src: "/images/forest.webp", local: false },
];

export function GalleryExample() {
  const [photos, setPhotos] = useState<Photo[]>(saved);
  const [errors, setErrors] = useState<string[]>([]);
  const [urls] = useState(() => new Set<string>());
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  const total = photos.reduce((sum, photo) => sum + photo.size, 0);

  function remove(ids: Set<string>) {
    for (const photo of photos) {
      if (ids.has(photo.id) && photo.local) {
        URL.revokeObjectURL(photo.src);
        urls.delete(photo.src);
      }
    }
    setPhotos((current) => current.filter((photo) => !ids.has(photo.id)));
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <FileDropzone
        label="Drop photos here or browse"
        hint="JPG, PNG or WebP, up to 8 MB each"
        accept="image/*"
        maxSize={8 * 1024 * 1024}
        maxFiles={12 - photos.length}
        disabled={photos.length >= 12}
        className="py-8"
        onFiles={(files) => {
          setErrors([]);
          setPhotos((current) => [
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
          ]);
        }}
        onReject={setErrors}
      />

      {errors.length ? (
        <ul role="alert" className="text-caption-1-regular text-destructive-strong">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <p className="text-body-2-medium text-foreground">
          {photos.length} {photos.length === 1 ? "photo" : "photos"}
          <span className="text-muted-foreground tnum"> · {formatBytes(total)}</span>
        </p>
        <Button
          variant="ghost"
          size="small"
          disabled={!photos.length}
          onClick={() => remove(new Set(photos.map((photo) => photo.id)))}
        >
          Clear all
        </Button>
      </div>

      {photos.length ? (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {photos.map((photo, index) => (
            <li
              key={photo.id}
              className="group/photo relative aspect-square animate-enter overflow-hidden rounded-xl border border-border bg-muted"
              style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.name}
                className="size-full object-cover transition-[scale] duration-enter ease-standard group-hover/photo:scale-105"
              />
              {/* Media chrome over a photo: fixed black and white, not theme tokens. */}
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-2.5 pt-6 pb-2 text-caption-1-medium text-white">
                <span className="block truncate">{photo.name}</span>
              </span>
              <button
                type="button"
                onClick={() => remove(new Set([photo.id]))}
                aria-label={`Remove ${photo.name}`}
                className="absolute top-2 right-2 grid size-7 cursor-pointer place-items-center rounded-md bg-black/55 text-white outline-none backdrop-blur-sm hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white pointer-fine:opacity-0 pointer-fine:group-hover/photo:opacity-100 pointer-fine:focus-visible:opacity-100"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid place-items-center gap-2 rounded-xl border border-border bg-muted py-10 text-center">
          <ImagePlus aria-hidden className="size-5 text-muted-foreground" />
          <p className="text-body-2-regular text-muted-foreground">No photos yet.</p>
        </div>
      )}
    </div>
  );
}
