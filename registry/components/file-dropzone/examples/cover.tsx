"use client";

import { ImageUp, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "../../../lib/cn";
import { useFileDrop } from "../file-dropzone";

export function CoverExample() {
  const [cover, setCover] = useState<string | null>("/images/aurora.webp");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [urls] = useState(() => new Set<string>());
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  // A pretend upload that counts to 100; replace it with your request's progress.
  const uploading = progress !== null;
  useEffect(() => {
    if (!uploading) return;
    const timer = setInterval(() => {
      setProgress((value) => {
        if (value === null) return null;
        const next = value + 6 + Math.random() * 14;
        return next >= 100 ? null : next;
      });
    }, 160);
    return () => clearInterval(timer);
  }, [uploading]);

  function replace(next: string | null) {
    if (cover && urls.has(cover)) {
      URL.revokeObjectURL(cover);
      urls.delete(cover);
    }
    if (next) urls.add(next);
    setCover(next);
  }

  const { dragging, inputId, dropProps, inputProps, open } = useFileDrop({
    accept: "image/png,image/jpeg,image/webp",
    multiple: false,
    maxSize: 10 * 1024 * 1024,
    onFiles: ([file]) => {
      if (!file) return;
      setError(null);
      replace(URL.createObjectURL(file));
      setProgress(0);
    },
    onReject: ([message]) => setError(message ?? null),
  });

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div
        {...dropProps}
        className={cn(
          "group/cover relative aspect-[21/9] overflow-hidden rounded-xl border bg-muted",
          cover ? "border-border" : "border-dashed border-control-border-hover",
          "data-[dragging]:border-primary data-[dragging]:ring-4 data-[dragging]:ring-brand-subtle",
        )}
      >
        <input {...inputProps} aria-label="Cover image" aria-describedby={`${inputId}-hint`} />
        {cover ? (
          // Keyed by source, so a new cover fades in over the old one's place.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={cover}
            src={cover}
            alt="Cover"
            className={cn(
              "size-full animate-enter object-cover transition-[filter,scale] duration-enter ease-standard",
              (uploading || dragging) && "scale-[1.02] blur-[2px]",
            )}
          />
        ) : (
          <button
            type="button"
            onClick={open}
            className="flex size-full cursor-pointer flex-col items-center justify-center gap-2 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <ImageUp aria-hidden className="size-6 text-muted-foreground" />
            <span className="text-body-medium text-foreground">Add a cover image</span>
            <span className="text-caption-1-regular text-muted-foreground">or drop one here</span>
          </button>
        )}

        {/* Media chrome over the photo: fixed black and white, not theme tokens. */}
        {cover && !uploading ? (
          <div className="absolute inset-0 flex items-end justify-end gap-2 bg-gradient-to-t from-black/45 via-transparent p-3 pointer-fine:opacity-0 pointer-fine:group-hover/cover:opacity-100 pointer-fine:has-[:focus-visible]:opacity-100">
            <button
              type="button"
              onClick={open}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-black/55 px-2.5 text-body-2-medium text-white outline-none backdrop-blur-sm hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white"
            >
              <ImageUp aria-hidden className="size-4" />
              Change cover
            </button>
            <button
              type="button"
              onClick={() => replace(null)}
              aria-label="Remove cover"
              className="grid size-8 cursor-pointer place-items-center rounded-md bg-black/55 text-white outline-none backdrop-blur-sm hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white"
            >
              <Trash2 aria-hidden className="size-4" />
            </button>
          </div>
        ) : null}

        {uploading || dragging ? (
          <div className="absolute inset-0 grid animate-fade-in place-items-center bg-black/35 text-white">
            {uploading ? (
              <div
                role="progressbar"
                aria-label="Uploading cover"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                className="relative grid size-16 place-items-center"
              >
                <svg viewBox="0 0 40 40" aria-hidden className="absolute inset-0 -rotate-90">
                  <circle
                    cx="20"
                    cy="20"
                    r="17"
                    fill="none"
                    strokeWidth="3"
                    className="stroke-white/25"
                  />
                  <circle
                    cx="20"
                    cy="20"
                    r="17"
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                    pathLength={100}
                    strokeDasharray="100"
                    strokeDashoffset={100 - progress}
                    className="stroke-white transition-[stroke-dashoffset] duration-standard ease-standard"
                  />
                </svg>
                <span className="text-caption-1-semibold tnum">{Math.round(progress)}%</span>
              </div>
            ) : (
              <span className="text-body-medium">Drop to replace the cover</span>
            )}
          </div>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-caption-1-regular text-destructive-strong">
          {error}
        </p>
      ) : (
        <p id={`${inputId}-hint`} className="text-caption-1-regular text-muted-foreground">
          2100 × 900 or larger, PNG, JPG or WebP up to 10 MB. Keep faces and text away from the
          bottom edge, where the profile overlaps.
        </p>
      )}
    </div>
  );
}
