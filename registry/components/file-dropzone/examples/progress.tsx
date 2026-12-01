"use client";

import { CircleAlert, CircleCheck, FileText, RotateCw, X } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "../../../lib/cn";
import { FileDropzone, formatBytes } from "../file-dropzone";

type Status = "uploading" | "done" | "failed";

interface Upload {
  id: string;
  name: string;
  size: number;
  progress: number;
  status: Status;
}

export function ProgressExample() {
  const [uploads, setUploads] = useState<Upload[]>([
    { id: "brief", name: "launch-brief.pdf", size: 1_240_000, progress: 100, status: "done" },
    { id: "deck", name: "q3-review.key", size: 18_600_000, progress: 46, status: "failed" },
  ]);

  // A pretend transfer so the queue has something to show, failing now and
  // then so retry has something to do. Yours would read progress from
  // `XMLHttpRequest.upload.onprogress` or a presigned-URL client.
  const active = uploads.some((upload) => upload.status === "uploading");
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      setUploads((current) =>
        current.map((upload) => {
          if (upload.status !== "uploading") return upload;
          if (Math.random() < 0.02) return { ...upload, status: "failed" };
          const progress = Math.min(100, upload.progress + 4 + Math.random() * 12);
          return { ...upload, progress, status: progress >= 100 ? "done" : "uploading" };
        }),
      );
    }, 200);
    return () => clearInterval(timer);
  }, [active]);

  const count = (status: Status) => uploads.filter((upload) => upload.status === status).length;
  const update = (id: string, change: Partial<Upload>) =>
    setUploads((current) =>
      current.map((upload) => (upload.id === id ? { ...upload, ...change } : upload)),
    );

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <FileDropzone
        hint="Any file, up to 50 MB each"
        maxSize={50 * 1024 * 1024}
        className="py-8"
        onFiles={(files) =>
          setUploads((current) => [
            ...files.map((file) => ({
              id: crypto.randomUUID(),
              name: file.name,
              size: file.size,
              progress: 0,
              status: "uploading" as const,
            })),
            ...current,
          ])
        }
      />

      <p
        aria-live="polite"
        className="flex flex-wrap gap-x-4 gap-y-1 text-caption-1-medium text-muted-foreground tnum"
      >
        <span>
          <span className="text-foreground">{count("done")}</span> done
        </span>
        <span>
          <span className="text-foreground">{count("uploading")}</span> uploading
        </span>
        {count("failed") ? (
          <span className="text-destructive-strong">{count("failed")} failed</span>
        ) : null}
      </p>

      <ul className="flex flex-col gap-2">
        {uploads.map((upload) => (
          <li
            key={upload.id}
            className={cn(
              "flex animate-enter items-center gap-3 rounded-xl border bg-card p-3 lit edge",
              upload.status === "failed" ? "border-destructive/40" : "border-border",
            )}
          >
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-md",
                upload.status === "done" && "bg-success-subtle text-success-strong",
                upload.status === "failed" && "bg-destructive-subtle text-destructive-strong",
                upload.status === "uploading" && "bg-muted text-muted-foreground",
              )}
            >
              {upload.status === "done" ? (
                <CircleCheck key="done" aria-hidden className="size-4 animate-icon-swap" />
              ) : upload.status === "failed" ? (
                <CircleAlert key="failed" aria-hidden className="size-4 animate-icon-swap" />
              ) : (
                <FileText key="file" aria-hidden className="size-4" />
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-body-2-medium text-foreground">{upload.name}</p>
                <p className="shrink-0 text-caption-1-medium text-muted-foreground tnum">
                  {upload.status === "done"
                    ? formatBytes(upload.size)
                    : upload.status === "failed"
                      ? "Upload failed"
                      : `${Math.round(upload.progress)}%`}
                </p>
              </div>
              <div
                role="progressbar"
                aria-label={`${upload.name} upload`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(upload.progress)}
                className="h-1 overflow-hidden rounded-full bg-muted well"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-data ease-standard",
                    upload.status === "done" && "bg-success",
                    upload.status === "failed" && "bg-destructive",
                    upload.status === "uploading" && "bg-meter",
                  )}
                  style={{ width: `${upload.progress}%` }}
                />
              </div>
            </div>
            {upload.status === "failed" ? (
              <button
                type="button"
                onClick={() => update(upload.id, { status: "uploading", progress: 0 })}
                aria-label={`Retry ${upload.name}`}
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:bg-ghost-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCw aria-hidden className="size-3.5" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() =>
                setUploads((current) => current.filter((entry) => entry.id !== upload.id))
              }
              aria-label={
                upload.status === "uploading" ? `Cancel ${upload.name}` : `Remove ${upload.name}`
              }
              className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:bg-ghost-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
