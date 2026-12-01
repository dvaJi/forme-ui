"use client";

import { Camera, X } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "../../../lib/cn";
import { formatBytes, useFileDrop } from "../file-dropzone";

const MAX_SIZE = 2 * 1024 * 1024;

export function AvatarExample() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // An object URL holds the image in memory until it is revoked, so each one
  // is released when it is replaced, removed, or the field goes.
  const [urls] = useState(() => new Set<string>());
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  function show(next: File | null) {
    if (preview) {
      URL.revokeObjectURL(preview);
      urls.delete(preview);
    }
    const url = next ? URL.createObjectURL(next) : null;
    if (url) urls.add(url);
    setFile(next);
    setPreview(url);
  }

  const { dragging, inputId, dropProps, inputProps } = useFileDrop({
    accept: "image/png,image/jpeg,image/webp",
    multiple: false,
    maxSize: MAX_SIZE,
    onFiles: ([next]) => {
      setError(null);
      show(next ?? null);
    },
    onReject: ([message]) => setError(message ?? null),
  });

  function clear() {
    show(null);
    setError(null);
  }

  return (
    <div className="flex items-center gap-5">
      <div className="relative">
        {/* The avatar itself is the target: click it, tab to it, or drop on it. */}
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <label
          htmlFor={inputId}
          {...dropProps}
          className={cn(
            "group relative grid size-20 cursor-pointer place-items-center overflow-hidden rounded-full border border-dashed border-control-border-hover bg-muted text-muted-foreground",
            "hover:border-control-border-active hover:text-foreground",
            "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
            "data-[dragging]:border-primary data-[dragging]:bg-brand-subtle data-[dragging]:text-brand",
            preview && "border-solid border-border",
          )}
        >
          <input {...inputProps} aria-describedby={`${inputId}-hint`} />
          {preview ? (
            // A local object URL, so a plain img: there is nothing for an image optimiser to fetch.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="size-full animate-enter object-cover" />
          ) : (
            <Camera
              aria-hidden
              className="size-6 transition-[scale] duration-standard ease-standard group-data-[dragging]:scale-110"
            />
          )}
          <span className="sr-only">{preview ? "Change photo" : "Upload a photo"}</span>
        </label>
        {preview ? (
          <button
            type="button"
            onClick={clear}
            aria-label="Remove photo"
            className="absolute -top-0.5 -right-0.5 grid size-6 animate-enter cursor-pointer place-items-center rounded-full border border-border bg-card text-muted-foreground shadow-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden className="size-3.5" />
          </button>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-body-medium text-foreground">
          {dragging ? "Drop to use this photo" : file ? file.name : "Profile photo"}
        </p>
        <p id={`${inputId}-hint`} className="text-caption-1-regular text-muted-foreground">
          {file ? formatBytes(file.size) : `PNG, JPG or WebP, up to ${formatBytes(MAX_SIZE)}`}
        </p>
        {error ? (
          <p role="alert" className="text-caption-1-regular text-destructive-strong">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
