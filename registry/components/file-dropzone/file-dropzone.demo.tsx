"use client";

import { FileText, X } from "lucide-react";
import { useEffect, useState } from "react";

import { FileDropzone, formatBytes } from "./file-dropzone";

interface Upload {
  id: string;
  name: string;
  size: number;
  progress: number;
}

export function FileDropzoneDemo() {
  const [uploads, setUploads] = useState<Upload[]>([
    { id: "seed", name: "brand-guidelines.pdf", size: 2_480_000, progress: 100 },
  ]);
  const [errors, setErrors] = useState<string[]>([]);

  // A pretend upload, so the list has something to show. Yours would report
  // progress from `XMLHttpRequest.upload.onprogress` or a presigned-URL client.
  useEffect(() => {
    if (uploads.every((upload) => upload.progress >= 100)) return;
    const timer = setInterval(() => {
      setUploads((current) =>
        current.map((upload) =>
          upload.progress >= 100
            ? upload
            : { ...upload, progress: Math.min(100, upload.progress + 6 + Math.random() * 14) },
        ),
      );
    }, 180);
    return () => clearInterval(timer);
  }, [uploads]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <FileDropzone
        hint="PNG, JPG or PDF, up to 10 MB each"
        accept="image/png,image/jpeg,.pdf"
        maxSize={10 * 1024 * 1024}
        onFiles={(files) => {
          setErrors([]);
          setUploads((current) => [
            ...files.map((file) => ({
              id: `${file.name}-${file.lastModified}-${Math.random()}`,
              name: file.name,
              size: file.size,
              progress: 0,
            })),
            ...current,
          ]);
        }}
        onReject={setErrors}
      />

      {errors.length ? (
        <ul role="alert" className="text-caption-1-regular text-destructive">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}

      <ul className="flex flex-col gap-2">
        {uploads.map((upload) => {
          const done = upload.progress >= 100;
          return (
            <li
              key={upload.id}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                <FileText aria-hidden className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate text-body-2-medium text-foreground">{upload.name}</p>
                  <p className="shrink-0 text-caption-1-regular tabular-nums text-muted-foreground">
                    {done ? formatBytes(upload.size) : `${Math.round(upload.progress)}%`}
                  </p>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full transition-[width] duration-200 ${done ? "bg-success" : "bg-primary"}`}
                    style={{ width: `${upload.progress}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                aria-label={`Remove ${upload.name}`}
                onClick={() =>
                  setUploads((current) => current.filter((entry) => entry.id !== upload.id))
                }
                className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
